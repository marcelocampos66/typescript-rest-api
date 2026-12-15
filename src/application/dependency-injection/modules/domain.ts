import { container } from '../../../core/dependency-injection';
import { PermissionCatalog } from '../../../core/authorization';
import { USERS_PERMISSIONS } from '../../../domains/v1/users/authorization/permissions';
import { PROFILES_PERMISSIONS } from '../../../domains/v1/profiles/authorization/permissions';
import { AuthorizationInstanceTokens, ContainerInstanceTokens, UseCasesInstanceTokens } from '../../../core/dependency-injection/tokens';
import { PermissionResolver } from '../../../core/protocols';
import { UserController } from '../../../domains/v1/users/controllers';
import { UserService } from '../../../domains/v1/users/services';
import { AssignProfiles, CreateUser, SignUp } from '../../../domains/v1/users/use-cases';
import { AuthController } from '../../../domains/v1/users/subdomains/auth/controllers';
import { SignIn } from '../../../domains/v1/users/subdomains/auth/use-cases';
import { ProfileController } from '../../../domains/v1/profiles/controllers';
import { ProfilePermissionResolver, ProfileService } from '../../../domains/v1/profiles/services';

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

  // Auth
  container.register<SignIn>(UseCasesInstanceTokens.SIGN_IN, SignIn);
  container.register<AuthController>(ContainerInstanceTokens.AUTH_CONTROLLER_V1, AuthController);

  container.register<ProfileService>(ContainerInstanceTokens.PROFILE_SERVICE_V1, ProfileService);
  container.register<ProfileController>(ContainerInstanceTokens.PROFILE_CONTROLLER_V1, ProfileController);
  container.register<PermissionResolver>(AuthorizationInstanceTokens.PERMISSION_RESOLVER, ProfilePermissionResolver);
};
