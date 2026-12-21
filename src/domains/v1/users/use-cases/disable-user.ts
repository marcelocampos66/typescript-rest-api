import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase, Identifier } from '../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { NotFoundError } from '../../../../core/errors';
import { UserService } from '../services';
import { UsersErrorMessages } from '../helpers/enums';
import { SessionService } from '../subdomains/auth/services';
import { ProfileService } from '../../profiles/services';

@injectable()
export class DisableUser implements UseCase<DisableUser.Input, void> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.SESSION_SERVICE_V1) private readonly sessionService: SessionService,
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
  ) {}

  async execute({ userId }: DisableUser.Input): Promise<void> {
    const user = await this.userService.disable(userId);
    if (!user) {
      throw new NotFoundError(UsersErrorMessages.notFound);
    }

    await this.sessionService.revokeAllForUser(userId);
    this.profileService.invalidateUserPermissions(userId);
  }
}

declare namespace DisableUser {
  type Input = {
    userId: Identifier;
  }
}
