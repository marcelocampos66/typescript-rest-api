import { definePermissions } from '../../../../../core/authorization';

export const USERS_PERMISSIONS = definePermissions([
  'users:create',
  'users:read',
  'users:update',
  'users:assign-profile',
  'users:disable',
]);

export type UsersPermission = typeof USERS_PERMISSIONS[number];
