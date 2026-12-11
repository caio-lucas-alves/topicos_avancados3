import { Repository } from './Repository';

export class MapRepository<K, V> implements Repository<K, V> {
  private readonly store = new Map<K, V>();

  save(key: K, value: V): void {
    this.store.set(key, value);
  }

  findById(key: K): V | undefined {
    return this.store.get(key);
  }

  delete(key: K): boolean {
    return this.store.delete(key);
  }

  findAll(): V[] {
    return Array.from(this.store.values());
  }

  get size(): number {
    return this.store.size;
  }
}
