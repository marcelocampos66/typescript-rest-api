import axios, { AxiosError, AxiosInstance } from 'axios';
import { inject, injectable } from '../../core/dependency-injection';
import { LoggerInstanceTokens } from '../../core/dependency-injection/tokens';
import { Logger } from '../../core/protocols';
import { HttpClient, HttpClientRequestConfig, HttpClientResponse } from '../../data/protocols/http-client';
import { ExternalServiceError } from '../../core/errors';
import { HTTP_CLIENT_TIMEOUT } from '../../application/config/env';

type RequestOptions = HttpClientRequestConfig & {
  method: 'get' | 'post' | 'put' | 'patch' | 'delete';
  url: string;
  data?: unknown;
};

@injectable()
export class AxiosHttpClient implements HttpClient {
  private readonly instance: AxiosInstance = axios.create({ timeout: HTTP_CLIENT_TIMEOUT });

  constructor(
    @inject(LoggerInstanceTokens.LOGGER) private readonly logger: Logger,
  ) {}

  async get<T = unknown>(url: string, config?: HttpClientRequestConfig): Promise<HttpClientResponse<T>> {
    return this.request<T>({ method: 'get', url, ...config });
  }

  async post<T = unknown>(url: string, body?: unknown, config?: HttpClientRequestConfig): Promise<HttpClientResponse<T>> {
    return this.request<T>({ method: 'post', url, data: body, ...config });
  }

  async put<T = unknown>(url: string, body?: unknown, config?: HttpClientRequestConfig): Promise<HttpClientResponse<T>> {
    return this.request<T>({ method: 'put', url, data: body, ...config });
  }

  async patch<T = unknown>(url: string, body?: unknown, config?: HttpClientRequestConfig): Promise<HttpClientResponse<T>> {
    return this.request<T>({ method: 'patch', url, data: body, ...config });
  }

  async delete<T = unknown>(url: string, config?: HttpClientRequestConfig): Promise<HttpClientResponse<T>> {
    return this.request<T>({ method: 'delete', url, ...config });
  }

  private async request<T>(options: RequestOptions): Promise<HttpClientResponse<T>> {
    const { method, url, data, headers, params, timeout } = options;

    try {
      const response = await this.instance.request<T>({ method, url, data, headers, params, timeout });

      return { statusCode: response.status, body: response.data };
    } catch (error) {
      throw this.handleError(error as AxiosError, url);
    }
  }

  private handleError(error: AxiosError, url: string): ExternalServiceError {
    if (error.response) {
      this.logger.error(`External API call failed: ${url}`, { statusCode: error.response.status, data: error.response.data });

      return new ExternalServiceError(`Request to ${url} failed with status ${error.response.status}`, {
        upstreamStatus: error.response.status,
      });
    }

    this.logger.error(`External API call errored: ${url}`, { error: error.message });

    return new ExternalServiceError(`Request to ${url} failed: ${error.message}`);
  }
}
