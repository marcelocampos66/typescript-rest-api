import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase, Identifier } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { ValidationError } from '../../../../core/errors';
import { unique } from '../../../../core/helpers/collections';
import { User } from '../entities';
import { UserService } from '../services';
import { UsersErrorMessages } from '../helpers/enums';
import { ProfileService } from '../../profiles/services';

@injectable()
export class AssignProfiles implements UseCase<AssignProfiles.Input, AssignProfiles.Output> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
  ) {}

  async execute({ userId, profileIds }: AssignProfiles.Input): Promise<AssignProfiles.Output> {
    const requested = unique(profileIds);
    const found = new Set((await this.profileService.findByIds(requested)).map((profile) => profile.id));
    const unknown = requested.filter((id) => !found.has(id));
    if (unknown.length) {
      throw new ValidationError(`${UsersErrorMessages.unknownProfiles}: ${unknown.join(', ')}`);
    }

    const user = await this.userService.assignProfiles(userId, requested);
    this.profileService.invalidateUserPermissions(userId);

    return user;
  }
}

declare namespace AssignProfiles {
  type Input = {
    userId: Identifier;
    profileIds: Identifier[];
  }

  type Output = Result<User>;
}
