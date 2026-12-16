import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase } from '../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { ProfileService } from '../services';
import { SYSTEM_PROFILES } from '../helpers/constants';

@injectable()
export class VerifySystemProfiles implements UseCase<void, VerifySystemProfiles.Output> {
  constructor(
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
  ) {}

  async execute(): Promise<VerifySystemProfiles.Output> {
    const issues: VerifySystemProfiles.Issue[] = [];

    for (const definition of SYSTEM_PROFILES) {
      const stored = await this.profileService.findByKeyIncludingDeleted(definition.key);
      if (!stored) {
        issues.push({ key: definition.key, problem: 'missing' });
        continue;
      }
      if (!stored.isSystem) {
        issues.push({ key: definition.key, problem: 'key-taken-by-non-system-profile' });
        continue;
      }

      const profile = await this.profileService.findByKey(definition.key);
      if (!profile) {
        issues.push({ key: definition.key, problem: 'disabled' });
        continue;
      }

      const differences = profile.differencesFrom(definition);
      if (differences.length) {
        issues.push({ key: definition.key, problem: 'outdated', fields: differences });
      }
    }

    return { valid: issues.length === 0, issues };
  }
}

declare namespace VerifySystemProfiles {
  type Issue = {
    key: string;
    problem: 'missing' | 'key-taken-by-non-system-profile' | 'disabled' | 'outdated';
    fields?: string[];
  };

  type Output = {
    valid: boolean;
    issues: Issue[];
  };
}
