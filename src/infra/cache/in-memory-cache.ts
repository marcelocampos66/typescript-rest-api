import { Cache } from '../../data/protocols/cache';

type CacheEntry<V> = {
  value: V;
  expiresAt: number;
};

export class InMemoryCache<V> implements Cache<V> {
  private readonly entries = new Map<string, CacheEntry<V>>();

  private generation = 0;

  constructor(private readonly ttlMs: number) {}

  public async getOrLoad(key: string, loader: () => Promise<V>): Promise<V> {
    const entry = this.entries.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      return entry.value;
    }

    const generation = this.generation;
    const value = await loader();

    if (generation === this.generation) {
      this.entries.set(key, { value, expiresAt: Date.now() + this.ttlMs });
    }

    return value;
  }

  public delete(key: string): void {
    this.generation++;
    this.entries.delete(key);
  }

  public clear(): void {
    this.generation++;
    this.entries.clear();
  }
}
