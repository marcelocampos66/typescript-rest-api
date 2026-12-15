import { inject, injectable } from '../../../../../../core/dependency-injection';
import { UseCase } from '../../../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../../../core/dependency-injection/tokens';
import { UnauthorizedError } from '../../../../../../core/errors';
import { UserService } from '../../../services';
import { SessionCredentials, SessionService } from '../services';
import { AuthErrorMessages } from '../helpers/enums';

@injectable()
export class RefreshSession implements UseCase<RefreshSession.Input, RefreshSession.Output> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.SESSION_SERVICE_V1) private readonly sessionService: SessionService,
  ) {}

  async execute({ refreshToken }: RefreshSession.Input): Promise<RefreshSession.Output> {
    const session = await this.sessionService.authenticate(refreshToken);

    const user = await this.userService.findById(session.userId, { select: { _id: true } });
    if (!user) {
      await this.sessionService.revoke(String(session.id), session.userId);
      throw new UnauthorizedError(AuthErrorMessages.invalidRefreshToken);
    }

    return this.sessionService.rotate(session);
  }
}

declare namespace RefreshSession {
  type Input = {
    refreshToken: string;
  }

  type Output = SessionCredentials;
}
