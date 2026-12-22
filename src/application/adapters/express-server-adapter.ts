import express, { NextFunction, Request, Response } from 'express';
import bodyParser from 'body-parser';
import cors from "cors";
import { expressMiddlewareAdapter } from '../adapters';
import { createExpressErrorMiddleware } from './express-error-middleware';
import { HttpServer, Logger, Middleware } from '../../core/protocols';

interface Link {
  href: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
}

interface Links {
  self?: Link;
  update?: Link;
  delete?: Link;
  [key: string]: Link | undefined;
}

interface Meta {
  _links?: Links;
  _pagination?: {
    total: number;
    page: number;
    limit: number;
  };
  [key: string]: any;
}

interface FinalFormattedResponse<T> {
  data: T | T[];
  _meta?: Meta;
  [key: string]: any;
}

class ExpressServerAdapterHelpers {
  static cleanObject(input: any) {
    if (!input || typeof input !== "object") {
      return input;
    }
    let cleaned = { ...input };
    if ("__v" in cleaned) {
      delete cleaned.__v;
      return cleaned;
    }

    return cleaned;
  }
}

export class ExpressServerAdapter implements HttpServer {
  private readonly server: express.Express = express();

  constructor(private readonly logger: Logger) {
    this.setupDefaultAppMiddlewares();
    this.setupResource();
  }

  private setupDefaultAppMiddlewares() {
    this.server.use(cors());
    this.server.use(bodyParser.json());
    this.server.use(bodyParser.urlencoded({ extended: true }));
    this.server.use(async (request, _response, next) => {
      this.logger.info(`REQUEST - [${new Date().toISOString()}] ${request.method} ${request.url}`);

      next();
    });
    this.server.use(async (request, response, next) => {
      response.on("finish", () => {
        this.logger.info(
          `RESPONSE - [${new Date().toISOString()}] ${request.method} ${request.url} ${response.statusCode} ${response.statusMessage}`
        );
        this.logger.info(`HEADERS`, response.getHeaders());
      });
      
      next();
    });
  }

  public setupMiddlewares(Middlewares: (new () => Middleware)[]) {
    for (const AppMiddleware of Middlewares) {
      const middleware = new AppMiddleware();
      this.server.use(expressMiddlewareAdapter(middleware));
    }
  }

  public async setupRoutes(setupMethod: Function) {
    this.server.get("/", (_request: Request, response: Response) => {
      return response.status(200).json({ message: "Server online!" });
    });
    await setupMethod(this.server);
  }

  public setupErrorHandlers() {
    this.server.use(createExpressErrorMiddleware(this.logger));
  }

  public getServerInstance() {
    return this.server;
  }

  private setupResource() {
    this.server.use(
      (request: Request, response: Response, next: NextFunction) => {
        const originalMethod = response.json;

        response.json = function (body: any) {
          if (!body) {
            return originalMethod.call(this, body);
          }

          let finalResponse: FinalFormattedResponse<any>;

          if (Array.isArray(body)) {
            finalResponse = {
              data: body.map(ExpressServerAdapterHelpers.cleanObject),
            };

            return originalMethod.call(this, finalResponse);
          } 
          
          if (body.data && Array.isArray(body.data)) {
            finalResponse = {
              data: body.data.map(ExpressServerAdapterHelpers.cleanObject),
            }
          } else {
            finalResponse = {
              data: ExpressServerAdapterHelpers.cleanObject(body),
            }
          }

          if ("_meta" in body) {
            finalResponse._meta = {
              ...body._meta,
            };
          }

          if (
            "data" in body &&
            Array.isArray(body.data) &&
            "_pagination" in body
          ) {
            finalResponse._meta = {
              ...(body._meta || {}),
              _pagination: {
                ...body._pagination,
              },
            };
          }

          return originalMethod.call(this, finalResponse);
        };

        next();
      }
    );
  }

  public startServer(port: number) {
    this.server.listen(port, () => {
      this.logger.info(`API online on port: ${port}`);
    });
  }
}
