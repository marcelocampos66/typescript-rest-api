import { inject, injectable } from '../../../../core/dependency-injection';
import { Identifier } from '../../../../core/protocols';
import { Service } from '../../../../core/base';
import { PermissionCatalog } from '../../../../core/authorization';
import { Result } from '../../../../core/protocols/repository';
import { Cache } from '../../../../data/protocols/cache';
import {
  AuthorizationInstanceTokens,
  CacheInstanceTokens,
  ContainerInstanceTokens,
} from '../../../../core/dependency-injection/tokens';
import { ConflictError, NotFoundError, ValidationError } from '../../../../core/errors';
import { UserService } from '../../users/services';
import { ProfileRepository } from '../repositories';
import { Profile, ProfileChanges } from '../entities';
import { ProfilesErrorMessages } from '../helpers/enums';
import { SystemProfileDefinition } from '../helpers/constants';

@injectable()
export class ProfileService extends Service<Profile> {
  private readonly profileRepository: ProfileRepository;
  private readonly userService: UserService;
  private readonly permissionCatalog: PermissionCatalog;
  private readonly permissionsCache: Cache<Set<string>>;

  constructor(
    @inject(ContainerInstanceTokens.PROFILE_REPOSITORY_V1) profileRepository: ProfileRepository,
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) userService: UserService,
    @inject(AuthorizationInstanceTokens.PERMISSION_CATALOG) permissionCatalog: PermissionCatalog,
    @inject(CacheInstanceTokens.PERMISSIONS_CACHE) permissionsCache: Cache<Set<string>>,
  ) {
    super(profileRepository);
    this.profileRepository = profileRepository;
    this.userService = userService;
    this.permissionCatalog = permissionCatalog;
    this.permissionsCache = permissionsCache;
  }

  public listPermissions(): string[] {
    return this.permissionCatalog.list();
  }

  public async getUserPermissions(userId: Identifier): Promise<Set<string>> {
    const user = await this.userService.findById(userId, { select: ['profiles'] });
    if (!user?.profiles?.length) {
      return new Set();
    }

    const profiles = await this.profileRepository.listByIds(user.profiles);

    return new Set(profiles.flatMap((profile) => profile.permissions));
  }

  public async createProfile(data: ProfileService.CreateProfileInput): Promise<Result<Profile>> {
    this.ensureKnownPermissions(data.permissions);
    const profile = Profile.create({ ...data, isSystem: false });

    const keyAlreadyRegistered = await this.repository.findOne({ key: data.key }, { includeDeleted: true });
    if (keyAlreadyRegistered) {
      throw new ConflictError(ProfilesErrorMessages.keyAlreadyRegistered);
    }

    return this.repository.create(profile);
  }

  public async updateProfile(profileId: Identifier, data: ProfileService.UpdateProfileInput): Promise<Result<Profile>> {
    if (data.permissions) {
      this.ensureKnownPermissions(data.permissions);
    }
    const profile = await this.findProfile(profileId);
    const changes = profile.update(data);

    const updatedProfile = await this.repository.update(profileId, changes);
    this.permissionsCache.clear();

    return updatedProfile;
  }

  public async deleteProfile(profileId: Identifier): Promise<void> {
    const profile = await this.findProfile(profileId);
    profile.ensureRemovable();

    if (await this.userService.hasUsersWithProfile(profileId)) {
      throw new ConflictError(ProfilesErrorMessages.profileInUse);
    }

    await this.repository.disable(profileId);
    this.permissionsCache.clear();
  }

  public async syncSystemProfile(definition: SystemProfileDefinition): Promise<Result<Profile>> {
    this.ensureKnownPermissions(definition.permissions);

    const existing = await this.findByKeyIncludingDeleted(definition.key);
    if (!existing) {
      return this.repository.create(Profile.create({ ...definition, isSystem: true }));
    }
    if (!existing.isSystem) {
      throw new ConflictError(`${ProfilesErrorMessages.systemKeyTaken}: ${definition.key}`);
    }

    await this.repository.restore(existing.id);

    const changes = existing.syncWith(definition);
    if (!Object.keys(changes).length) {
      return existing;
    }

    return this.repository.update(existing.id, changes);
  }

  public async findByKeyIncludingDeleted(key: string): Promise<Result<Profile> | null> {
    return this.repository.findOne({ key }, { includeDeleted: true });
  }

  public async findByKey(key: string): Promise<Result<Profile> | null> {
    return this.repository.findOne({ key });
  }

  public async findByIds(ids: Identifier[]): Promise<Result<Profile>[]> {
    return this.profileRepository.listByIds(ids);
  }

  public invalidateUserPermissions(userId: Identifier): void {
    this.permissionsCache.delete(userId);
  }

  private ensureKnownPermissions(permissions: readonly string[]): void {
    const unknown = this.permissionCatalog.findUnknown(permissions);
    if (unknown.length) {
      throw new ValidationError(`${ProfilesErrorMessages.unknownPermissions}: ${unknown.join(', ')}`);
    }
  }

  private async findProfile(profileId: Identifier): Promise<Result<Profile>> {
    const profile = await this.repository.findById(profileId);
    if (!profile) {
      throw new NotFoundError(ProfilesErrorMessages.notFound);
    }

    return profile;
  }
}

declare namespace ProfileService {
  type CreateProfileInput = {
    key: string;
    name: string;
    description?: string;
    permissions: string[];
  }

  type UpdateProfileInput = ProfileChanges
}
