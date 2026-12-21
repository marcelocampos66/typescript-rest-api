import { inject, injectable } from '../../../../core/dependency-injection';
import { PermissionResolver, Identifier } from '../../../../core/protocols';
import { Cache } from '../../../../data/protocols/cache';
import { CacheInstanceTokens, ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { ProfileService } from './profile-service';

@injectable()
export class ProfilePermissionResolver implements PermissionResolver {
  constructor(
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
    @inject(CacheInstanceTokens.PERMISSIONS_CACHE) private readonly permissionsCache: Cache<Set<string>>,
  ) {}

  public async getPermissions(userId: Identifier): Promise<Set<string>> {
    return this.permissionsCache.getOrLoad(userId, () => this.profileService.getUserPermissions(userId));
  }
}
