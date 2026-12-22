import { model } from 'mongoose';
import { profileSchema } from '../schemas';
import { Profile } from '../../../../domains/v1/profiles/entities';

export const ProfileModel = model<Profile>('Profile', profileSchema);
