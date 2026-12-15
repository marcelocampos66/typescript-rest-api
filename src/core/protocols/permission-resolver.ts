export interface PermissionResolver {
  getPermissions(userId: string): Promise<Set<string>>;
}
