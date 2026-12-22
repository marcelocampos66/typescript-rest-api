import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase, Identifier } from '../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { ProfileService } from '../services';
import { SYSTEM_PROFILES } from '../helpers/constants';

@injectable()
export class SyncSystemProfiles implements UseCase<void, SyncSystemProfiles.Output> {
  constructor(
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
  ) {}

  async execute(): Promise<SyncSystemProfiles.Output> {
    const synced: SyncSystemProfiles.Output = [];
    for (const definition of SYSTEM_PROFILES) {
      const profile = await this.profileService.syncSystemProfile(definition);
      synced.push({ key: profile.key, id: profile.id });
    }

    return synced;
  }
}

declare namespace SyncSystemProfiles {
  type Output = { key: string; id: Identifier }[];
}
