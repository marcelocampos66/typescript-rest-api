import { httpResponse, HttpStatusCode } from '../helpers/http';
import { HttpResponse, Middleware } from '../protocols';
import {ContentTypeMiddlewareErrors} from "../helpers/enums";

const ALLOWED_CONTENT_TYPES = [
  "application/json",
  "application/x-www-form-urlencoded",
];

export class ContentTypeMiddleware implements Middleware {
  async handle(
    request: { ['content-type']?: string } = {}
  ): Promise<HttpResponse> {
    if (!request['content-type']) {
      return httpResponse(HttpStatusCode.OK);
    }

    const mediaType = request['content-type'].split(';')[0].trim().toLowerCase();
    if (!ALLOWED_CONTENT_TYPES.includes(mediaType)) {
      return httpResponse(HttpStatusCode.UNSUPPORTED_MEDIA_TYPE, {
        message: ContentTypeMiddlewareErrors.UNSUPPORTED_MEDIA_TYPE,
      });
    }

    return httpResponse(HttpStatusCode.OK);
  }
}
