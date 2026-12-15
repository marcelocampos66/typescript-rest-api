import { container } from '../../../core/dependency-injection';
import { AuthorizationInstanceTokens, MiddlewareInstanceTokens } from '../../../core/dependency-injection/tokens';
import { PermissionCatalog } from '../../../core/authorization';
import { AuthMiddleware, AuthorizationMiddleware, RequestValidatorMiddleware } from '../../../core/middlewares';

export const registerCoreModule = () => {
  container.registerSingleton<PermissionCatalog>(
    AuthorizationInstanceTokens.PERMISSION_CATALOG,
    PermissionCatalog
  );
  container.register<AuthMiddleware>(
    MiddlewareInstanceTokens.AUTH,
    AuthMiddleware
  );
  container.register<RequestValidatorMiddleware>(
    MiddlewareInstanceTokens.REQUEST_VALIDATOR,
    RequestValidatorMiddleware
  );
  container.register<AuthorizationMiddleware>(
    MiddlewareInstanceTokens.AUTHORIZATION,
    AuthorizationMiddleware
  );
};
