import { model } from 'mongoose';
import { sessionSchema } from '../schemas';
import { Session } from '../../../../domains/v1/users/subdomains/auth/entities';

export const SessionModel = model<Session>('Session', sessionSchema);
