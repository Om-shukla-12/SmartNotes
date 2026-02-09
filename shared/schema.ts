import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["admin", "faculty", "student"] }).notNull(),
  name: text("name").notNull(),
  email: text("email"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const facultyDetails = pgTable("faculty_details", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  department: text("department").notNull(),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const groups = pgTable("groups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  className: text("class_name").notNull(), // 'class' is a reserved word
  batch: text("batch").notNull(), // e.g., "2023"
  department: text("department").notNull(),
  facultyId: integer("faculty_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type", { enum: ["pdf", "ppt", "doc"] }).notNull(),
  fileUrl: text("file_url").notNull(),
  groupId: integer("group_id").notNull().references(() => groups.id),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const feedbacks = pgTable("feedbacks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ one, many }) => ({
  facultyDetails: one(facultyDetails, {
    fields: [users.id],
    references: [facultyDetails.userId],
  }),
  groups: many(groups),
}));

export const facultyDetailsRelations = relations(facultyDetails, ({ one }) => ({
  user: one(users, {
    fields: [facultyDetails.userId],
    references: [users.id],
  }),
}));

export const groupsRelations = relations(groups, ({ one, many }) => ({
  faculty: one(users, {
    fields: [groups.facultyId],
    references: [users.id],
  }),
  materials: many(materials),
}));

export const materialsRelations = relations(materials, ({ one }) => ({
  group: one(groups, {
    fields: [materials.groupId],
    references: [groups.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertFacultyDetailsSchema = createInsertSchema(facultyDetails).omit({ id: true, userId: true, isApproved: true, createdAt: true });
export const insertGroupSchema = createInsertSchema(groups).omit({ id: true, facultyId: true, createdAt: true });
export const insertMaterialSchema = createInsertSchema(materials).omit({ id: true, groupId: true, uploadedAt: true });
export const insertFeedbackSchema = createInsertSchema(feedbacks).omit({ id: true, createdAt: true });
export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type FacultyDetail = typeof facultyDetails.$inferSelect;
export type Group = typeof groups.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type Feedback = typeof feedbacks.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;

// Request Types
export type LoginRequest = Pick<InsertUser, "username" | "password">;
export type RegisterRequest = InsertUser & { department?: string }; // Department only for faculty
export type CreateGroupRequest = z.infer<typeof insertGroupSchema>;
export type CreateMaterialRequest = z.infer<typeof insertMaterialSchema> & { groupId: number };
export type CreateFeedbackRequest = z.infer<typeof insertFeedbackSchema>;
export type CreateContactMessageRequest = z.infer<typeof insertContactMessageSchema>;

// Response Types
export type UserResponse = Omit<User, "password">;
export type GroupResponse = Group & { facultyName?: string };
export type MaterialResponse = Material;
export type FacultyApprovalResponse = UserResponse & { department: string; isApproved: boolean; facultyDetailId: number };

// Filter Types
export interface MaterialFilterParams {
  batch?: string;
  department?: string;
  semester?: string; // Not in schema, but requested. Can map to 'className' or add field. Let's assume 'className' covers class/sem context or add sem.
  className?: string;
}
