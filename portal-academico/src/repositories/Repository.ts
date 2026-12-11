export interface Repository<K, V> {
  save(key: K, value: V): void;
  findById(key: K): V | undefined;
  delete(key: K): boolean;
  findAll(): V[];
  get size(): number;
}
