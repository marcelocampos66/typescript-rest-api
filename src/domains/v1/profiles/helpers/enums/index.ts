export enum ProfilesErrorMessages {
  notFound = 'Profile not found',
  keyAlreadyRegistered = 'This profile key is already registered',
  systemProfileImmutable = 'System profiles cannot be modified or removed',
  profileInUse = 'This profile is assigned to one or more users',
  unknownPermissions = 'Unknown permissions',
  invalidKey = 'Profile key must contain only lowercase letters, numbers and hyphens',
  nameRequired = 'Profile name is required',
  systemKeyTaken = 'A non-system profile already uses this system profile key; rename or remove it',
}
