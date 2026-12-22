import { AppError } from './app-error';

export class ExternalServiceError extends AppError {
  public readonly upstreamStatus?: number;

  constructor(message: string, options: { upstreamStatus?: number } = {}) {
    super(message);
    this.upstreamStatus = options.upstreamStatus;
  }

  get unreachable(): boolean {
    return this.upstreamStatus === undefined;
  }
}
