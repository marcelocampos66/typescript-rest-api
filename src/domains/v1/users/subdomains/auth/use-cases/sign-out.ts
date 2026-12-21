import { inject, injectable } from '../../../../../../core/dependency-injection';
import { UseCase, Identifier } from '../../../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../../../core/dependency-injection/tokens';
import { SessionService } from '../services';

@injectable()
export class SignOut implements UseCase<SignOut.Input, void> {
  constructor(
    @inject(ContainerInstanceTokens.SESSION_SERVICE_V1) private readonly sessionService: SessionService,
  ) {}

  async execute({ userId, sessionId }: SignOut.Input): Promise<void> {
    await this.sessionService.revoke(sessionId, userId);
  }
}

declare namespace SignOut {
  type Input = {
    userId: Identifier;
    sessionId: Identifier;
  }
}
