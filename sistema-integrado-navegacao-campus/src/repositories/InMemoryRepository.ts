import { Repository } from "./Repository.js";

export class InMemoryRepository<K, V> implements Repository<K, V> {
  private readonly items = new Map<K, V>();

  save(id: K, entity: V): void {
    this.items.set(id, entity);
  }

  findById(id: K): V | undefined {
    return this.items.get(id);
  }

  delete(id: K): boolean {
    return this.items.delete(id);
  }

  findAll(): V[] {
    return Array.from(this.items.values());
  }

  size(): number {
    return this.items.size;
  }
}
