import { httpResponse, HttpStatusCode } from '../helpers/http';
import { Middleware, RequestSchema } from '../protocols';

export class RequestValidatorMiddleware implements Middleware {
  public async handle(request: unknown, schema: RequestSchema) {
    const result = await schema['~standard'].validate(request);
    if (!('value' in result)) {
      return httpResponse(HttpStatusCode.UNPROCESSABLE_ENTITY, { message: result.issues[0].message });
    }

    return httpResponse(HttpStatusCode.OK, result.value);
  }
}
