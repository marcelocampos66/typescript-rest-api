export interface TransactionHandler {
  run<T>(work: () => Promise<T>): Promise<T>;
}
