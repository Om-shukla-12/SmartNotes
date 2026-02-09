import { z } from 'zod';
import { 
  insertUserSchema, 
  insertGroupSchema, 
  insertMaterialSchema, 
  insertFeedbackSchema, 
  insertContactMessageSchema,
  users,
  groups,
  materials,
  feedbacks,
  contactMessages,
  facultyDetails
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  forbidden: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(), // Returns User object (sanitize password in handler)
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: insertUserSchema.extend({
        department: z.string().optional(), // For faculty
      }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  admin: {
    pendingFaculty: {
      method: 'GET' as const,
      path: '/api/admin/faculty/pending' as const,
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect & { department: string; facultyDetailId: number }>()),
      },
    },
    approveFaculty: {
      method: 'POST' as const,
      path: '/api/admin/faculty/:id/approve' as const,
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    rejectFaculty: {
      method: 'POST' as const,
      path: '/api/admin/faculty/:id/reject' as const,
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    feedbacks: {
      method: 'GET' as const,
      path: '/api/admin/feedbacks' as const,
      responses: {
        200: z.array(z.custom<typeof feedbacks.$inferSelect>()),
      },
    },
    messages: {
      method: 'GET' as const,
      path: '/api/admin/messages' as const,
      responses: {
        200: z.array(z.custom<typeof contactMessages.$inferSelect>()),
      },
    },
  },
  faculty: {
    groups: {
      list: {
        method: 'GET' as const,
        path: '/api/faculty/groups' as const,
        responses: {
          200: z.array(z.custom<typeof groups.$inferSelect>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/faculty/groups' as const,
        input: insertGroupSchema,
        responses: {
          201: z.custom<typeof groups.$inferSelect>(),
          400: errorSchemas.validation,
        },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/faculty/groups/:id' as const,
        responses: {
          204: z.void(),
          404: errorSchemas.notFound,
        },
      },
    },
    uploadMaterial: {
      method: 'POST' as const,
      path: '/api/faculty/materials' as const,
      input: insertMaterialSchema.extend({ groupId: z.number() }),
      responses: {
        201: z.custom<typeof materials.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  student: {
    filter: {
      method: 'GET' as const,
      path: '/api/student/materials' as const,
      input: z.object({
        batch: z.string().optional(),
        department: z.string().optional(),
        className: z.string().optional(),
        subject: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof materials.$inferSelect & { facultyName: string; subject: string }>()),
      },
    },
  },
  public: {
    contact: {
      method: 'POST' as const,
      path: '/api/contact' as const,
      input: insertContactMessageSchema,
      responses: {
        201: z.custom<typeof contactMessages.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    feedback: {
      method: 'POST' as const,
      path: '/api/feedback' as const,
      input: insertFeedbackSchema,
      responses: {
        201: z.custom<typeof feedbacks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
