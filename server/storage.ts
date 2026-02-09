import { 
  users, facultyDetails, groups, materials, feedbacks, contactMessages,
  type User, type InsertUser, type FacultyDetail, type Group, type Material, type Feedback, type ContactMessage,
  type CreateGroupRequest, type CreateMaterialRequest, type CreateFeedbackRequest, type CreateContactMessageRequest
} from "@shared/schema";
import { db } from "./db";
import { eq, and, like } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser & { department?: string }): Promise<User>;
  
  // Faculty
  getFacultyDetail(userId: number): Promise<FacultyDetail | undefined>;
  getPendingFaculty(): Promise<(User & { department: string; facultyDetailId: number })[]>;
  approveFaculty(facultyDetailId: number): Promise<void>;
  rejectFaculty(facultyDetailId: number): Promise<void>;

  // Groups
  createGroup(group: CreateGroupRequest & { facultyId: number }): Promise<Group>;
  getGroupsByFaculty(facultyId: number): Promise<Group[]>;
  deleteGroup(id: number): Promise<void>;
  getGroup(id: number): Promise<Group | undefined>;

  // Materials
  createMaterial(material: CreateMaterialRequest): Promise<Material>;
  getMaterialsByGroup(groupId: number): Promise<Material[]>;
  getMaterialsByFilter(filters: { batch?: string; department?: string; className?: string; subject?: string }): Promise<(Material & { facultyName: string; subject: string })[]>;

  // Public
  createFeedback(feedback: CreateFeedbackRequest): Promise<Feedback>;
  getFeedbacks(): Promise<Feedback[]>;
  createContactMessage(message: CreateContactMessageRequest): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
}

export class DatabaseStorage implements IStorage {
  // User & Auth
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser & { department?: string }): Promise<User> {
    const { department, ...userData } = insertUser;
    const [user] = await db.insert(users).values(userData).returning();

    if (userData.role === "faculty" && department) {
      await db.insert(facultyDetails).values({
        userId: user.id,
        department,
        isApproved: false, // Default to unapproved
      });
    }

    return user;
  }

  // Faculty
  async getFacultyDetail(userId: number): Promise<FacultyDetail | undefined> {
    const [detail] = await db.select().from(facultyDetails).where(eq(facultyDetails.userId, userId));
    return detail;
  }

  async getPendingFaculty(): Promise<(User & { department: string; facultyDetailId: number })[]> {
    const result = await db
      .select({
        user: users,
        detail: facultyDetails
      })
      .from(users)
      .innerJoin(facultyDetails, eq(users.id, facultyDetails.userId))
      .where(and(eq(users.role, "faculty"), eq(facultyDetails.isApproved, false)));

    return result.map(({ user, detail }) => ({
      ...user,
      department: detail.department,
      facultyDetailId: detail.id
    }));
  }

  async approveFaculty(facultyDetailId: number): Promise<void> {
    await db.update(facultyDetails)
      .set({ isApproved: true })
      .where(eq(facultyDetails.id, facultyDetailId));
  }

  async rejectFaculty(facultyDetailId: number): Promise<void> {
    const [detail] = await db.select().from(facultyDetails).where(eq(facultyDetails.id, facultyDetailId));
    if (detail) {
      await db.delete(facultyDetails).where(eq(facultyDetails.id, facultyDetailId));
      await db.delete(users).where(eq(users.id, detail.userId));
    }
  }

  // Groups
  async createGroup(group: CreateGroupRequest & { facultyId: number }): Promise<Group> {
    const [newGroup] = await db.insert(groups).values(group).returning();
    return newGroup;
  }

  async getGroupsByFaculty(facultyId: number): Promise<Group[]> {
    return await db.select().from(groups).where(eq(groups.facultyId, facultyId));
  }

  async getGroup(id: number): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group;
  }

  async deleteGroup(id: number): Promise<void> {
    await db.delete(materials).where(eq(materials.groupId, id));
    await db.delete(groups).where(eq(groups.id, id));
  }

  // Materials
  async createMaterial(material: CreateMaterialRequest): Promise<Material> {
    const [newMaterial] = await db.insert(materials).values(material).returning();
    return newMaterial;
  }

  async getMaterialsByGroup(groupId: number): Promise<Material[]> {
    return await db.select().from(materials).where(eq(materials.groupId, groupId));
  }

  async getMaterialsByFilter(filters: { batch?: string; department?: string; className?: string; subject?: string }): Promise<(Material & { facultyName: string; subject: string })[]> {
    const conditions = [];
    if (filters.batch) conditions.push(eq(groups.batch, filters.batch));
    if (filters.department) conditions.push(eq(groups.department, filters.department));
    if (filters.className) conditions.push(eq(groups.className, filters.className));
    if (filters.subject) conditions.push(like(groups.subject, `%${filters.subject}%`));

    const result = await db
      .select({
        material: materials,
        group: groups,
        faculty: users
      })
      .from(materials)
      .innerJoin(groups, eq(materials.groupId, groups.id))
      .innerJoin(users, eq(groups.facultyId, users.id))
      .where(and(...conditions));

    return result.map(({ material, group, faculty }) => ({
      ...material,
      facultyName: faculty.name,
      subject: group.subject
    }));
  }

  // Public
  async createFeedback(feedback: CreateFeedbackRequest): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedbacks).values(feedback).returning();
    return newFeedback;
  }

  async getFeedbacks(): Promise<Feedback[]> {
    return await db.select().from(feedbacks);
  }

  async createContactMessage(message: CreateContactMessageRequest): Promise<ContactMessage> {
    const [newMessage] = await db.insert(contactMessages).values(message).returning();
    return newMessage;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return await db.select().from(contactMessages);
  }
}

export const storage = new DatabaseStorage();
