import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase } from '../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { NotFoundError } from '../../../../core/errors';
import { UserService } from '../services';
import { UsersErrorMessages } from '../helpers/enums';
import { ProfileService } from '../../profiles/services';
import { ADMIN_PROFILE_KEY } from '../../profiles/helpers/constants';

@injectable()
export class GrantAdmin implements UseCase<GrantAdmin.Input, GrantAdmin.Output> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
  ) {}

  async execute({ email }: GrantAdmin.Input): Promise<GrantAdmin.Output> {
    const adminProfile = await this.profileService.findByKey(ADMIN_PROFILE_KEY);
    if (!adminProfile?.isSystem) {
      throw new NotFoundError(`${UsersErrorMessages.systemProfileMissing}: ${ADMIN_PROFILE_KEY}`);
    }

    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundError(UsersErrorMessages.notFound);
    }

    const adminProfileId = String(adminProfile.id);
    if (user.profiles.includes(adminProfileId)) {
      return { userId: String(user.id), status: 'already-admin' };
    }

    await this.userService.assignProfiles(String(user.id), [...user.profiles, adminProfileId]);
    this.profileService.invalidateUserPermissions(String(user.id));

    return { userId: String(user.id), status: 'granted' };
  }
}

declare namespace GrantAdmin {
  type Input = { email: string };

  type Output = {
    userId: string;
    status: 'granted' | 'already-admin';
  };
}
