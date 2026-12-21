import { Identifier } from './entity';

export interface PermissionResolver {
  getPermissions(userId: Identifier): Promise<Set<string>>;
}
