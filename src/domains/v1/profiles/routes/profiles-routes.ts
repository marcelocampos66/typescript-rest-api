import { RouteConfig } from '../../../../core/protocols';
import { injectable, inject } from '../../../../core/dependency-injection';
import { AuthMiddleware, AuthorizationMiddleware, RequestValidatorMiddleware } from '../../../../core/middlewares';
import { Routes, use } from '../../../../core/base';
import { Delete, Get, Post, Put } from '../../../../core/decorators';
import { ContainerInstanceTokens, MiddlewareInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { ProfileController } from '../controllers';
import { ProfilesPermission } from '../authorization/permissions';
import {
  createProfileRequestSchema,
  listProfilesRequestSchema,
  profileIdRequestSchema,
  updateProfileRequestSchema,
} from '../validators';

@injectable()
export class ProfilesRoutes extends Routes {
  constructor(
    @inject(ContainerInstanceTokens.PROFILE_CONTROLLER_V1) private readonly controller: ProfileController,
    @inject(MiddlewareInstanceTokens.AUTH) private readonly authMiddleware: AuthMiddleware,
    @inject(MiddlewareInstanceTokens.AUTHORIZATION) private readonly authorizationMiddleware: AuthorizationMiddleware<ProfilesPermission>,
    @inject(MiddlewareInstanceTokens.REQUEST_VALIDATOR) private readonly requestValidatorMiddleware: RequestValidatorMiddleware,
  ) {
    super();
  }

  @Get('/permissions')
  public listPermissions(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['profiles:read']),
      ],
      controller: this.controller.listPermissions,
    };
  }

  @Get('/profiles')
  public listProfiles(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['profiles:read']),
        use(this.requestValidatorMiddleware, listProfilesRequestSchema),
      ],
      controller: this.controller.listProfiles,
    };
  }

  @Get('/profiles/:profileId')
  public findProfileById(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['profiles:read']),
        use(this.requestValidatorMiddleware, profileIdRequestSchema),
      ],
      controller: this.controller.findProfileById,
    };
  }

  @Post('/profiles')
  public createProfile(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['profiles:create']),
        use(this.requestValidatorMiddleware, createProfileRequestSchema),
      ],
      controller: this.controller.createProfile,
    };
  }

  @Put('/profiles/:profileId')
  public updateProfile(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['profiles:update']),
        use(this.requestValidatorMiddleware, updateProfileRequestSchema),
      ],
      controller: this.controller.updateProfile,
    };
  }

  @Delete('/profiles/:profileId')
  public deleteProfile(): RouteConfig {
    return {
      middlewares: [
        use(this.authMiddleware),
        use(this.authorizationMiddleware, ['profiles:delete']),
        use(this.requestValidatorMiddleware, profileIdRequestSchema),
      ],
      controller: this.controller.deleteProfile,
    };
  }
}

export default ProfilesRoutes;
