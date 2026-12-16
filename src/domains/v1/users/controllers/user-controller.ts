import { injectable, inject } from '../../../../core/dependency-injection';
import { bind } from '../../../../core/decorators';
import { Controller } from '../../../../core/base';
import { UserService } from '../services';
import { ContainerInstanceTokens, UseCasesInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { HttpStatusCode } from '../../../../core/helpers/http';
import { UsersErrorMessages } from '../helpers/enums';
import { AssignProfiles, CreateUser, DisableUser, SignUp, UpdateUser } from '../use-cases';

@injectable()
export class UserController extends Controller {
  private readonly userService: UserService;
  private readonly singUp: SignUp;
  private readonly createUserUseCase: CreateUser;
  private readonly assignProfilesUseCase: AssignProfiles;
  private readonly updateUserUseCase: UpdateUser;
  private readonly disableUserUseCase: DisableUser;

  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) userService: UserService,
    @inject(UseCasesInstanceTokens.SIGN_UP) singUp: SignUp,
    @inject(UseCasesInstanceTokens.CREATE_USER) createUserUseCase: CreateUser,
    @inject(UseCasesInstanceTokens.ASSIGN_PROFILES) assignProfilesUseCase: AssignProfiles,
    @inject(UseCasesInstanceTokens.UPDATE_USER) updateUserUseCase: UpdateUser,
    @inject(UseCasesInstanceTokens.DISABLE_USER) disableUserUseCase: DisableUser,
  ) {
    super();
    this.userService = userService;
    this.singUp = singUp;
    this.createUserUseCase = createUserUseCase;
    this.assignProfilesUseCase = assignProfilesUseCase;
    this.updateUserUseCase = updateUserUseCase;
    this.disableUserUseCase = disableUserUseCase;
  }

  @bind
  public async signup(request: UserController.CreateUserRequest) {
    try {
      const { name, email, password, passwordConfirmation, cep } = request;
      const user = await this.singUp.execute({ name, email, password, passwordConfirmation, cep });

      return this.httpResponse(HttpStatusCode.CREATED, user);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async createUser(request: UserController.CreateUserRequest) {
    try {
      const { name, email, password }  = request;
      const user = await this.createUserUseCase.execute({ name, email, password });

      return this.httpResponse(HttpStatusCode.CREATED, user);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async listUsers(request: { page: number; size: number }) {
    try {
      const users = await this.userService.paginate({}, {
        page: request.page,
        size: request.size,
      });

      return this.httpResponse(HttpStatusCode.OK, users);
    } catch (error) {
      return this.handleError(error);
    }
  }
 
  @bind
  public async findUserById(request: UserController.FindUserByIdRequest) {
    try {
      const { userId } = request;
      const user = await this.userService.findById(userId);
      if (!user) {
        return this.httpResponse(HttpStatusCode.NOT_FOUND, { message: UsersErrorMessages.notFound })
      }
      
      return this.httpResponse(HttpStatusCode.OK, user);
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  @bind
  public async updateProfile(request: UserController.UpdateUserRequest) {
    try {
      const { auth, name, email, password } = request;
      await this.updateUserUseCase.execute({ userId: auth.id, sessionId: auth.sid, name, email, password });

      return this.httpResponse(HttpStatusCode.NO_CONTENT, null);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async assignProfiles(request: UserController.AssignProfilesRequest) {
    try {
      const { userId, profiles } = request;
      const user = await this.assignProfilesUseCase.execute({ userId, profileIds: profiles });

      return this.httpResponse(HttpStatusCode.OK, user);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async disable(request: UserController.DisableUserRequest) {
    try {
      const { userId } = request;
      await this.disableUserUseCase.execute({ userId });

      return this.httpResponse(HttpStatusCode.NO_CONTENT, null);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

declare namespace UserController {
  export interface CreateUserRequest {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
    cep?: string;
  }

  export interface AssignProfilesRequest {
    userId: string;
    profiles: string[];
  }

  export interface FindUserByIdRequest {
    userId: string;
  }

  export interface UpdateUserRequest {
    auth: Payload;
    name?: string;
    email?: string;
    password?: string;
  }

  export interface DisableUserRequest {
    userId: string;
  }
}
