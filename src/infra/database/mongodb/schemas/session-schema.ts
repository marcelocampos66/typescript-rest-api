import { Schema } from 'mongoose';
import { DefaultSchema } from './default-schema';
import { Session } from '../../../../domains/v1/users/subdomains/auth/entities';

export const sessionSchema = new DefaultSchema<Session>({
  userId: { type: Schema.Types.ObjectId as unknown as typeof String, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  revokedAt: { type: Date },
  lastUsedAt: { type: Date },
});
