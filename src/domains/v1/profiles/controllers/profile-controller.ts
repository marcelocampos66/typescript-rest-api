import { injectable, inject } from '../../../../core/dependency-injection';
import { bind } from '../../../../core/decorators';
import { Controller } from '../../../../core/base';
import { ContainerInstanceTokens } from '../../../../core/dependency-injection/tokens';
import { HttpStatusCode } from '../../../../core/helpers/http';
import { ProfileService } from '../services';
import { ProfilesErrorMessages } from '../helpers/enums';

@injectable()
export class ProfileController extends Controller {
  private readonly profileService: ProfileService;

  constructor(
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) profileService: ProfileService,
  ) {
    super();
    this.profileService = profileService;
  }

  @bind
  public async listPermissions(_request: unknown) {
    try {
      return this.httpResponse(HttpStatusCode.OK, this.profileService.listPermissions());
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async listProfiles(request: ProfileController.ListProfilesRequest) {
    try {
      const profiles = await this.profileService.paginate({}, {
        page: request.page,
        size: request.size,
      });

      return this.httpResponse(HttpStatusCode.OK, profiles);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async findProfileById(request: ProfileController.ProfileIdRequest) {
    try {
      const profile = await this.profileService.findById(request.profileId);
      if (!profile) {
        return this.httpResponse(HttpStatusCode.NOT_FOUND, { message: ProfilesErrorMessages.notFound });
      }

      return this.httpResponse(HttpStatusCode.OK, profile);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async createProfile(request: ProfileController.CreateProfileRequest) {
    try {
      const { key, name, description, permissions } = request;
      const profile = await this.profileService.createProfile({ key, name, description, permissions });

      return this.httpResponse(HttpStatusCode.CREATED, profile);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async updateProfile(request: ProfileController.UpdateProfileRequest) {
    try {
      const { profileId, name, description, permissions } = request;
      const profile = await this.profileService.updateProfile(profileId, { name, description, permissions });

      return this.httpResponse(HttpStatusCode.OK, profile);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async deleteProfile(request: ProfileController.ProfileIdRequest) {
    try {
      await this.profileService.deleteProfile(request.profileId);

      return this.httpResponse(HttpStatusCode.NO_CONTENT, null);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

declare namespace ProfileController {
  export interface ListProfilesRequest {
    page: number;
    size: number;
  }

  export interface ProfileIdRequest {
    profileId: string;
  }

  export interface CreateProfileRequest {
    key: string;
    name: string;
    description?: string;
    permissions: string[];
  }

  export interface UpdateProfileRequest {
    profileId: string;
    name?: string;
    description?: string;
    permissions?: string[];
  }
}
