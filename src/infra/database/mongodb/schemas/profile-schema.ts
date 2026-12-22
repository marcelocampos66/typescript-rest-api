import { DefaultSchema } from './default-schema';
import { Profile } from '../../../../domains/v1/profiles/entities';

export const profileSchema = new DefaultSchema<Profile>({
  key: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  permissions: { type: [String], default: [] },
  isSystem: { type: Boolean, default: false },
});
