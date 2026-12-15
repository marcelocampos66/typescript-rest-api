import { z } from 'zod';

const permissionsSchema = z.array(z.string().min(1));

const profileIdParams = z.object({
  profileId: z.string().length(24),
});

export const listProfilesRequestSchema = z.object({
  query: z.object({
    page: z.coerce.number(),
    size: z.coerce.number(),
  })
});

export const profileIdRequestSchema = z.object({
  params: profileIdParams,
});

export const createProfileRequestSchema = z.object({
  body: z.object({
    key: z.string().regex(/^[a-z0-9-]+$/, { message: 'key must contain only lowercase letters, numbers and hyphens' }),
    name: z.string().min(3),
    description: z.string().optional(),
    permissions: permissionsSchema,
  })
});

export const updateProfileRequestSchema = z.object({
  params: profileIdParams,
  body: z.object({
    name: z.string().min(3).optional(),
    description: z.string().optional(),
    permissions: permissionsSchema.optional(),
  })
});
