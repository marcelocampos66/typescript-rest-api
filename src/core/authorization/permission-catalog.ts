import { injectable } from '../dependency-injection';
import { WILDCARD_PERMISSION } from './permissions';

@injectable()
export class PermissionCatalog {
  private readonly permissions = new Set<string>([WILDCARD_PERMISSION]);

  public register(...permissionLists: ReadonlyArray<readonly string[]>): void {
    permissionLists.flat().forEach((permission) => this.permissions.add(permission));
  }

  public list(): string[] {
    return [...this.permissions];
  }

  public has(permission: string): boolean {
    return this.permissions.has(permission);
  }

  public findUnknown(permissions: readonly string[]): string[] {
    return permissions.filter((permission) => !this.permissions.has(permission));
  }
}
