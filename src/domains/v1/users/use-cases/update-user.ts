import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase, Identifier } from '../../../../core/protocols';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { UserService } from '../services';
import { SessionService } from '../subdomains/auth/services';

@injectable()
export class UpdateUser implements UseCase<UpdateUser.Input, void> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.SESSION_SERVICE_V1) private readonly sessionService: SessionService,
  ) {}

  async execute({ userId, sessionId, name, email, password }: UpdateUser.Input): Promise<void> {
    await this.userService.updateUser(userId, { name, email, password });

    if (password !== undefined) {
      await this.sessionService.revokeAllForUser(userId, sessionId);
    }
  }
}

declare namespace UpdateUser {
  type Input = {
    userId: Identifier;
    sessionId: Identifier;
    name?: string;
    email?: string;
    password?: string;
  }
}
