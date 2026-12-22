import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import {
  BrokerInstanceTokens,
  ExternalServiceInstanceTokens,
  UseCasesInstanceTokens,
} from '../../../../core/dependency-injection/tokens';
import { ValidationError } from '../../../../core/errors';
import { BrokerServer, BrokerServerConfigEnum } from '../../../../data/protocols/broker-servers';
import { AddressLookupService } from '../../../../data/protocols/external-services';
import { User } from '../entities';
import { UsersErrorMessages } from '../helpers/enums';
import { CreateUser } from './create-user';

@injectable()
export class SignUp implements UseCase<SignUp.Input, SignUp.Output> {
  constructor(
    @inject(UseCasesInstanceTokens.CREATE_USER) private readonly createUser: CreateUser,
    @inject(BrokerInstanceTokens.RABBITMQ_SERVER) private readonly broker: BrokerServer,
    @inject(ExternalServiceInstanceTokens.VIA_CEP_ADDRESS_LOOKUP_SERVICE) private readonly addressLookupService: AddressLookupService,
  ) {}

  async execute({ name, email, password, passwordConfirmation, cep }: SignUp.Input): Promise<SignUp.Output> {
    if (password !== passwordConfirmation) {
      throw new ValidationError(UsersErrorMessages.passwordsNotMatched);
    }

    const address = cep ? await this.addressLookupService.findByCep(cep) : undefined;
    const user = await this.createUser.execute({ name, email, password, address });

    this.broker.publishInQueue(BrokerServerConfigEnum.QUEUE_USER_CREATED, JSON.stringify(user));

    return user;
  }
}

declare namespace SignUp {
  type Input = {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
    cep?: string;
  }

  type Output = Result<User>;
}
