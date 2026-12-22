import { WILDCARD_PERMISSION } from '../../../../core/authorization';

export const DEFAULT_PROFILE_KEY = 'default';

export const ADMIN_PROFILE_KEY = 'admin';

export type SystemProfileDefinition = {
  key: string;
  name: string;
  description: string;
  permissions: string[];
};

export const SYSTEM_PROFILES: readonly SystemProfileDefinition[] = [
  {
    key: ADMIN_PROFILE_KEY,
    name: 'Administrator',
    description: 'Every permission',
    permissions: [WILDCARD_PERMISSION],
  },
  {
    key: DEFAULT_PROFILE_KEY,
    name: 'Default',
    description: 'Given to every new user',
    permissions: [],
  },
];
