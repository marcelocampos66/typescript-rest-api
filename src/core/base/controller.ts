import { httpResponse, errorToHttpResponse } from '../helpers/http';
import { AppError } from '../errors';
import { HttpResponse } from '../protocols';

export class Controller {
  protected async httpResponse(status: number, body?: unknown): Promise<HttpResponse> {
    return httpResponse(status, body);
  }

  protected async handleError(error: unknown): Promise<HttpResponse> {
    if (error instanceof AppError) {
      return errorToHttpResponse(error);
    }

    throw error;
  }
}
