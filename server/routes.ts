import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { pool } from "./db";
import connectPgSimple from "connect-pg-simple";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { User } from "@shared/schema";

const scryptAsync = promisify(scrypt);
const PgSession = connectPgSimple(session);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === Session & Auth Setup ===
  const sessionStore = new PgSession({
    pool,
    createTableIfMissing: true,
  });

  app.use(
    session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET || "default-secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        secure: app.get("env") === "production",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Invalid username" });
        }
        const isValid = await comparePasswords(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "Invalid password" });
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // === Object Storage Routes ===
  registerObjectStorageRoutes(app);

  // === Auth Routes ===
  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    // Sanitize user object (remove password) is already done by passport typically? No, we do it manually.
    // The schema response type is just user select, but we should strip password.
    if (!req.user) return res.status(401).send();
    const { password, ...safeUser } = req.user as User;
    res.json(safeUser);
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({
        ...input,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) throw err;
        const { password, ...safeUser } = user;
        res.status(201).json(safeUser);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const { password, ...safeUser } = req.user as User;
    res.json(safeUser);
  });

  // === Middleware for Role Protection ===
  const requireRole = (roles: string[]) => (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (!roles.includes(req.user.role)) return res.status(403).send();
    next();
  };

  // === Admin Routes ===
  app.get(api.admin.pendingFaculty.path, requireRole(["admin"]), async (req, res) => {
    const faculty = await storage.getPendingFaculty();
    res.json(faculty);
  });

  app.post(api.admin.approveFaculty.path, requireRole(["admin"]), async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.approveFaculty(id);
    res.json({ message: "Approved" });
  });

  app.post(api.admin.rejectFaculty.path, requireRole(["admin"]), async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.rejectFaculty(id);
    res.json({ message: "Rejected" });
  });

  app.get(api.admin.feedbacks.path, requireRole(["admin"]), async (req, res) => {
    const feedbacks = await storage.getFeedbacks();
    res.json(feedbacks);
  });

  app.get(api.admin.messages.path, requireRole(["admin"]), async (req, res) => {
    const messages = await storage.getContactMessages();
    res.json(messages);
  });

  // === Faculty Routes ===
  app.get(api.faculty.groups.list.path, requireRole(["faculty"]), async (req, res) => {
    const user = req.user as User;
    const groups = await storage.getGroupsByFaculty(user.id);
    res.json(groups);
  });

  app.post(api.faculty.groups.create.path, requireRole(["faculty"]), async (req, res) => {
    try {
      const user = req.user as User;
      const input = api.faculty.groups.create.input.parse(req.body);
      const group = await storage.createGroup({ ...input, facultyId: user.id });
      res.status(201).json(group);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).send();
    }
  });

  app.delete(api.faculty.groups.delete.path, requireRole(["faculty"]), async (req, res) => {
    const id = parseInt(req.params.id);
    // TODO: Check ownership
    const group = await storage.getGroup(id);
    if (!group || group.facultyId !== (req.user as User).id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await storage.deleteGroup(id);
    res.status(204).send();
  });

  app.post(api.faculty.uploadMaterial.path, requireRole(["faculty"]), async (req, res) => {
    try {
      const input = api.faculty.uploadMaterial.input.parse(req.body);
      // Verify group ownership
      const group = await storage.getGroup(input.groupId);
      if (!group || group.facultyId !== (req.user as User).id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const material = await storage.createMaterial(input);
      res.status(201).json(material);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).send();
    }
  });

  // === Student Routes ===
  app.get(api.student.filter.path, requireRole(["student", "faculty", "admin"]), async (req, res) => {
    const filters = req.query as any;
    const results = await storage.getMaterialsByFilter(filters);
    res.json(results);
  });

  // === Public Routes ===
  app.post(api.public.contact.path, async (req, res) => {
    try {
      const input = api.public.contact.input.parse(req.body);
      const msg = await storage.createContactMessage(input);
      res.status(201).json(msg);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).send();
    }
  });

  app.post(api.public.feedback.path, async (req, res) => {
    try {
      const input = api.public.feedback.input.parse(req.body);
      const fb = await storage.createFeedback(input);
      res.status(201).json(fb);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json({ message: err.errors[0].message });
      else res.status(500).send();
    }
  });

  // === Seed Data ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingUser = await storage.getUserByUsername("admin");
  if (!existingUser) {
    const password = await hashPassword("admin123");
    await storage.createUser({
      username: "admin",
      password,
      role: "admin",
      name: "Admin User",
      email: "admin@smartnotes.com"
    });
    console.log("Seeded admin user");

    // Seed some faculty
    const facPass = await hashPassword("faculty123");
    const fac1 = await storage.createUser({
      username: "faculty1",
      password: facPass,
      role: "faculty",
      name: "Dr. Smith",
      email: "smith@smartnotes.com",
      department: "Computer Engineering"
    });
    // Approve faculty1
    const fac1Detail = await storage.getFacultyDetail(fac1.id);
    if (fac1Detail) await storage.approveFaculty(fac1Detail.id);

    // Seed some groups
    const group1 = await storage.createGroup({
      name: "CS101 2023",
      subject: "Intro to CS",
      className: "CS101",
      batch: "2023",
      department: "Computer Engineering",
      facultyId: fac1.id
    });

    // Seed some materials
    await storage.createMaterial({
      title: "Lecture 1: Basics",
      type: "pdf",
      fileUrl: "https://example.com/lec1.pdf", // Placeholder
      groupId: group1.id
    });

    console.log("Seeded initial data");
  }
}
