export type ConnectionOptions = { dbName: string; appName?: string; maxPoolSize?: number; debug?: boolean };

export abstract class ClientProvider {
  abstract connect(options?: ConnectionOptions): Promise<void>;

  abstract disconnect(): Promise<void>;
}
