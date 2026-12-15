import { RouteConfig } from '../../../../../../core/protocols';
import { injectable, inject } from '../../../../../../core/dependency-injection';
import { AuthController } from '../controllers';
import { AuthMiddleware, RequestValidatorMiddleware } from '../../../../../../core/middlewares';
import { Routes, use } from '../../../../../../core/base';
import { Post } from '../../../../../../core/decorators';
import { ContainerInstanceTokens, MiddlewareInstanceTokens } from '../../../../../../core/dependency-injection/tokens';
import { authRequestSchema, refreshRequestSchema } from '../validators';

@injectable()
export class AuthRoutes extends Routes {
  constructor(
    @inject(ContainerInstanceTokens.AUTH_CONTROLLER_V1) private readonly controller: AuthController,
    @inject(MiddlewareInstanceTokens.AUTH) private readonly authMiddleware: AuthMiddleware,
    @inject(MiddlewareInstanceTokens.REQUEST_VALIDATOR) private readonly requestValidatorMiddleware: RequestValidatorMiddleware,
  ) {
    super();
  }

  @Post('/auth')
  public auth(): RouteConfig {
    return {
      middlewares: [
        use(this.requestValidatorMiddleware, authRequestSchema),
      ],
      controller: this.controller.auth,
    };
  }

  @Post('/auth/refresh')
  public refresh(): RouteConfig {
    return {
      middlewares: [
        use(this.requestValidatorMiddleware, refreshRequestSchema),
      ],
      controller: this.controller.refresh,
    };
  }

  @Post('/auth/logout')
  public logout(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
      ],
      controller: this.controller.logout,
    };
  }

  @Post('/auth/logout-all')
  public logoutAll(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
      ],
      controller: this.controller.logoutAll,
    };
  }
}

export default AuthRoutes;
