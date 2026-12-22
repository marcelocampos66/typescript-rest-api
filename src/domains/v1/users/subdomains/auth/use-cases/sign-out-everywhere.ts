import { inject, injectable } from '../../../../../../core/dependency-injection';
import { UseCase, Identifier } from '../../../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../../../core/dependency-injection/tokens';
import { SessionService } from '../services';

@injectable()
export class SignOutEverywhere implements UseCase<SignOutEverywhere.Input, void> {
  constructor(
    @inject(ContainerInstanceTokens.SESSION_SERVICE_V1) private readonly sessionService: SessionService,
  ) {}

  async execute({ userId }: SignOutEverywhere.Input): Promise<void> {
    await this.sessionService.revokeAllForUser(userId);
  }
}

declare namespace SignOutEverywhere {
  type Input = {
    userId: Identifier;
  }
}
