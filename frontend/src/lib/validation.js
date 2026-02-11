import { z } from "zod";

// Copied from backend/validation.js but using ES modules
// and ensuring consistency with what frontend expects

export const insertUserSchema = z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
    role: z.enum(["admin", "faculty", "student"]),
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address").min(1, "Email is required"),
    department: z.string().optional()
});

export const insertGroupSchema = z.object({
    name: z.string().min(1, "Group Name is required"),
    subject: z.string().min(1, "Subject is required"),
    className: z.string().min(1, "Class Name is required"),
    batch: z.string().min(1, "Batch is required"),
    department: z.string().min(1, "Department is required")
});

export const insertMaterialSchema = z.object({
    title: z.string().min(1, "Title is required"),
    type: z.enum(["pdf", "ppt", "doc"]),
    fileUrl: z.string().url("Invalid URL"),
    groupId: z.string().or(z.number())
});

export const insertFeedbackSchema = z.object({
    name: z.string().min(1, "Name is required"),
    message: z.string().min(1, "Message is required")
});

export const insertContactMessageSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email"),
    message: z.string().min(1, "Message is required")
});
