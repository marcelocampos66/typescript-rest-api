export interface Cache<V> {
  getOrLoad(key: string, loader: () => Promise<V>): Promise<V>;

  delete(key: string): void;

  clear(): void;
}
