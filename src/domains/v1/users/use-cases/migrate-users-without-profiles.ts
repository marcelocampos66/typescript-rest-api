import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase } from '../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { NotFoundError } from '../../../../core/errors';
import { UserService } from '../services';
import { UsersErrorMessages } from '../helpers/enums';
import { ProfileService } from '../../profiles/services';
import { DEFAULT_PROFILE_KEY } from '../../profiles/helpers/constants';

@injectable()
export class MigrateUsersWithoutProfiles implements UseCase<void, MigrateUsersWithoutProfiles.Output> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
  ) {}

  async execute(): Promise<MigrateUsersWithoutProfiles.Output> {
    const defaultProfile = await this.profileService.findByKey(DEFAULT_PROFILE_KEY);
    if (!defaultProfile?.isSystem) {
      throw new NotFoundError(`${UsersErrorMessages.systemProfileMissing}: ${DEFAULT_PROFILE_KEY}`);
    }

    const migrated = await this.userService.assignProfileToUsersWithoutProfiles(String(defaultProfile.id));

    return { migrated };
  }
}

declare namespace MigrateUsersWithoutProfiles {
  type Output = { migrated: number };
}
