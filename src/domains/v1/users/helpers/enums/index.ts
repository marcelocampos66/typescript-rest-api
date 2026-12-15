export enum UsersErrorMessages {
  emailAlreadyRegistered = 'This email is already registered',
  notFound = 'User not found',
  passwordsNotMatched = 'Passwords do not match',
  nameRequired = 'User name is required',
  emailRequired = 'User email is required',
  passwordRequired = 'User password is required',
  unknownProfiles = 'Unknown profiles',
  systemProfileMissing = 'System profile not found; run the access:sync-profiles script first',
}
