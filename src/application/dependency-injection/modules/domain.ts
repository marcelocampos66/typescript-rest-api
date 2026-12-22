import { container } from '../../../core/dependency-injection';
import { PermissionCatalog } from '../../../core/authorization';
import { USERS_PERMISSIONS } from '../../../domains/v1/users/authorization/permissions';
import { PROFILES_PERMISSIONS } from '../../../domains/v1/profiles/authorization/permissions';
import { AuthorizationInstanceTokens, ConfigInstanceTokens, ContainerInstanceTokens, UseCasesInstanceTokens } from '../../../core/dependency-injection/tokens';
import { PermissionResolver } from '../../../core/protocols';
import { UserController } from '../../../domains/v1/users/controllers';
import { UserService } from '../../../domains/v1/users/services';
import { AssignProfiles, CreateUser, DisableUser, GrantAdmin, MigrateUsersWithoutProfiles, SignUp, UpdateUser } from '../../../domains/v1/users/use-cases';
import { AuthController } from '../../../domains/v1/users/subdomains/auth/controllers';
import { RefreshSession, SignIn, SignOut, SignOutEverywhere } from '../../../domains/v1/users/subdomains/auth/use-cases';
import { SessionService } from '../../../domains/v1/users/subdomains/auth/services';
import { REFRESH_TOKEN_TTL_SECONDS } from '../../config/env';
import { ProfileController } from '../../../domains/v1/profiles/controllers';
import { ProfilePermissionResolver, ProfileService } from '../../../domains/v1/profiles/services';
import { SyncSystemProfiles, VerifySystemProfiles } from '../../../domains/v1/profiles/use-cases';

export const registerDomainModule = () => {
  container
    .getInstance<PermissionCatalog>(AuthorizationInstanceTokens.PERMISSION_CATALOG)
    .register(USERS_PERMISSIONS, PROFILES_PERMISSIONS);

  // Users
  container.register<UserService>(ContainerInstanceTokens.USER_SERVICE_V1, UserService);
  container.register<UserController>(ContainerInstanceTokens.USER_CONTROLLER_V1, UserController);
  container.register<CreateUser>(UseCasesInstanceTokens.CREATE_USER, CreateUser);
  container.register<SignUp>(UseCasesInstanceTokens.SIGN_UP, SignUp);
  container.register<AssignProfiles>(UseCasesInstanceTokens.ASSIGN_PROFILES, AssignProfiles);
  container.register<MigrateUsersWithoutProfiles>(UseCasesInstanceTokens.MIGRATE_USERS_WITHOUT_PROFILES, MigrateUsersWithoutProfiles);
  container.register<GrantAdmin>(UseCasesInstanceTokens.GRANT_ADMIN, GrantAdmin);
  container.register<UpdateUser>(UseCasesInstanceTokens.UPDATE_USER, UpdateUser);
  container.register<DisableUser>(UseCasesInstanceTokens.DISABLE_USER, DisableUser);

  // Auth
  container.registerInstance<number>(ConfigInstanceTokens.REFRESH_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS);
  container.register<SessionService>(ContainerInstanceTokens.SESSION_SERVICE_V1, SessionService);
  container.register<SignIn>(UseCasesInstanceTokens.SIGN_IN, SignIn);
  container.register<RefreshSession>(UseCasesInstanceTokens.REFRESH_SESSION, RefreshSession);
  container.register<SignOut>(UseCasesInstanceTokens.SIGN_OUT, SignOut);
  container.register<SignOutEverywhere>(UseCasesInstanceTokens.SIGN_OUT_EVERYWHERE, SignOutEverywhere);
  container.register<AuthController>(ContainerInstanceTokens.AUTH_CONTROLLER_V1, AuthController);

  container.register<ProfileService>(ContainerInstanceTokens.PROFILE_SERVICE_V1, ProfileService);
  container.register<ProfileController>(ContainerInstanceTokens.PROFILE_CONTROLLER_V1, ProfileController);
  container.register<PermissionResolver>(AuthorizationInstanceTokens.PERMISSION_RESOLVER, ProfilePermissionResolver);
  container.register<SyncSystemProfiles>(UseCasesInstanceTokens.SYNC_SYSTEM_PROFILES, SyncSystemProfiles);
  container.register<VerifySystemProfiles>(UseCasesInstanceTokens.VERIFY_SYSTEM_PROFILES, VerifySystemProfiles);
};
