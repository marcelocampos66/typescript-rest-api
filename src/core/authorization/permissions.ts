export const WILDCARD_PERMISSION = '*';

export const hasPermissions = (granted: ReadonlySet<string>, required: readonly string[]): boolean => {
  if (granted.has(WILDCARD_PERMISSION)) {
    return true;
  }

  return required.every((permission) => granted.has(permission));
};
