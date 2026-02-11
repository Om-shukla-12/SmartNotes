import {
    insertUserSchema,
    insertGroupSchema,
    insertMaterialSchema,
    insertFeedbackSchema,
    insertContactMessageSchema
} from "./validation";
import { z } from "zod";

// Replicating shared/routes.ts structure
export const api = {
    auth: {
        login: {
            path: "/api/auth/login",
            method: "POST",
            input: z.object({ username: z.string(), password: z.string() }),
            responses: {
                200: z.object({
                    id: z.any(),
                    username: z.string(),
                    role: z.string(),
                    name: z.string(),
                    email: z.string().optional()
                })
            }
        },
        register: {
            path: "/api/auth/register",
            method: "POST",
            input: insertUserSchema,
            responses: {
                201: z.object({
                    id: z.any(),
                    username: z.string(),
                    role: z.string(),
                    name: z.string(),
                    email: z.string().optional()
                })
            }
        },
        logout: {
            path: "/api/auth/logout"
        },
        me: {
            path: "/api/auth/me",
            responses: {
                200: z.object({
                    id: z.any(),
                    username: z.string(),
                    role: z.string(),
                    name: z.string(),
                    email: z.string().optional()
                })
            }
        }
    },
    admin: {
        pendingFaculty: {
            path: "/api/admin/pending-faculty",
            responses: { 200: z.array(z.any()) }
        },
        approveFaculty: {
            path: "/api/admin/approve-faculty/:id",
            responses: { 200: z.any() }
        },
        rejectFaculty: {
            path: "/api/admin/reject-faculty/:id",
            responses: { 200: z.any() }
        },
        feedbacks: {
            path: "/api/admin/feedbacks",
            responses: { 200: z.array(z.any()) }
        },
        messages: {
            path: "/api/admin/messages",
            responses: { 200: z.array(z.any()) }
        }
    },
    faculty: {
        groups: {
            list: {
                path: "/api/faculty/groups",
                responses: { 200: z.array(z.any()) }
            },
            create: {
                path: "/api/faculty/groups",
                input: insertGroupSchema,
                responses: { 201: z.any() }
            },
            delete: {
                path: "/api/faculty/groups/:id",
                responses: { 204: z.any() }
            }
        },
        uploadMaterial: {
            path: "/api/faculty/upload",
            input: insertMaterialSchema,
            responses: { 201: z.any() }
        }
    },
    student: {
        filter: {
            path: "/api/student/filter",
            responses: { 200: z.array(z.any()) }
        },
        options: {
            path: "/api/student/options",
            responses: {
                200: z.object({
                    subjects: z.array(z.string()),
                    classes: z.array(z.string()).optional()
                })
            }
        }
    },
    public: {
        contact: {
            path: "/api/contact",
            input: insertContactMessageSchema,
            responses: { 201: z.any() }
        },
        feedback: {
            path: "/api/feedback",
            input: insertFeedbackSchema,
            responses: { 201: z.any() }
        }
    }
};
