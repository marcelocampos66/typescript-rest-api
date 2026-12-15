import { RouteConfig } from '../../../../core/protocols';
import { injectable, inject } from '../../../../core/dependency-injection';
import { UserController } from '../controllers';
import { AuthMiddleware, AuthorizationMiddleware, RequestValidatorMiddleware } from '../../../../core/middlewares';
import { Routes, use } from '../../../../core/base';
import { Get, Post, Put, Delete } from '../../../../core/decorators';
import {
  getUserByIdRequestSchema,
  createUserRequestSchema,
  signUpRequestSchema,
  userUpdateRequestSchema,
  getUsersRequestSchema,
  assignProfilesRequestSchema,
  disableUserRequestSchema,
} from '../validators';
import { ContainerInstanceTokens, MiddlewareInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { UsersPermission } from '../authorization/permissions';

@injectable()
export class UsersRoutes extends Routes {
  constructor(
    @inject(ContainerInstanceTokens.USER_CONTROLLER_V1) private readonly controller: UserController,
    @inject(MiddlewareInstanceTokens.AUTH) private readonly authMiddleware: AuthMiddleware,
    @inject(MiddlewareInstanceTokens.AUTHORIZATION) private readonly authorizationMiddleware: AuthorizationMiddleware<UsersPermission>,
    @inject(MiddlewareInstanceTokens.REQUEST_VALIDATOR) private readonly requestValidatorMiddleware: RequestValidatorMiddleware,
  ) {
    super();
  }

  @Post('/users/sign-up')
  public signUp(): RouteConfig {
    return {
      middlewares: [
        use(this.requestValidatorMiddleware, signUpRequestSchema),
      ],
      controller: this.controller.signup,
    };
  }

  @Post('/users')
  public createUser(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['users:create']),
        use(this.requestValidatorMiddleware, createUserRequestSchema),
      ],
      controller: this.controller.createUser,
      options: { transactional: true },
    };
  }

  @Get('/users')
  public listUsers(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['users:read']),
        use(this.requestValidatorMiddleware, getUsersRequestSchema),
      ],
      controller: this.controller.listUsers,
      options: {
        cache: {
          maxAge: 60,
          type: 'private',
          revalidate: 'no-revalidate',
        },
      },
    };
  }

  @Get('/users/:userId')
  public findUserById(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['users:read']),
        use(this.requestValidatorMiddleware, getUserByIdRequestSchema),
      ],
      controller: this.controller.findUserById,
    };
  }

  @Put('/users/profile')
  public updateProfile(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.requestValidatorMiddleware, userUpdateRequestSchema),
      ],
      controller: this.controller.updateProfile,
    };
  }

  @Put('/users/:userId/profiles')
  public assignProfiles(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['users:assign-profile']),
        use(this.requestValidatorMiddleware, assignProfilesRequestSchema),
      ],
      controller: this.controller.assignProfiles,
    };
  }

  @Delete('/users/:userId')
  public disable(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['users:disable']),
        use(this.requestValidatorMiddleware, disableUserRequestSchema),
      ],
      controller: this.controller.disable,
    };
  }
}

export default UsersRoutes;
