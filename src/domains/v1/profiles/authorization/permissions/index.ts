import { definePermissions } from '../../../../../core/authorization';

export const PROFILES_PERMISSIONS = definePermissions([
  'profiles:create',
  'profiles:read',
  'profiles:update',
  'profiles:delete',
]);

export type ProfilesPermission = typeof PROFILES_PERMISSIONS[number];
