import { z } from 'zod';

export const authRequestSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});

export const refreshRequestSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1),
  }),
});
