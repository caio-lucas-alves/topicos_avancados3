export interface Repository<K, V> {
  save(id: K, entity: V): void;
  findById(id: K): V | undefined;
  delete(id: K): boolean;
  findAll(): V[];
}
