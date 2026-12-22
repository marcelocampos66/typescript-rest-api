import { z } from 'zod';

export const paginateUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  size: z.coerce.number().int().min(1).max(100).default(10),
});

export const getUsersRequestSchema = z.object({
  query: paginateUsersQuerySchema,
});

export const getUserByIdRequestSchema = z.object({
  params: z.object({
    userId: z.string().length(24),
  }),
});

export const createUserRequestSchema = z.object({
  body: z.object({
    name: z.string().min(3),
    email: z.string().email(),
    password: z.string().min(6),
  }),
});

export const signUpRequestSchema = z.object({
  body: createUserRequestSchema.shape.body.extend({
    passwordConfirmation: z.string(),
  }),
});

export const userUpdateRequestSchema = z.object({
  body: z.object({
    name: z.string().min(3).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
  }),
});

export const assignProfilesRequestSchema = z.object({
  params: z.object({
    userId: z.string().length(24),
  }),
  body: z.object({
    profiles: z.array(z.string().length(24)),
  }),
});

export const disableUserRequestSchema = z.object({
  params: z.object({
    userId: z.string().length(24),
  }),
});
