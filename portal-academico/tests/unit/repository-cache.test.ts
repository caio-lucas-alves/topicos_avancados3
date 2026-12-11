import { describe, expect, it } from 'vitest';
import { QueryCache } from '../../src/cache/QueryCache';
import { MapRepository } from '../../src/repositories/MapRepository';

describe('MapRepository<K, V>', () => {
  it('salva, consulta e atualiza chave existente sem aumentar o tamanho', () => {
    const repo = new MapRepository<string, { name: string }>();
    repo.save('2026001', { name: 'Ana Silva' });

    expect(repo.size).toBe(1);
    expect(repo.findById('2026001')).toEqual({ name: 'Ana Silva' });

    repo.save('2026001', { name: 'Ana Souza' });
    expect(repo.size).toBe(1);
    expect(repo.findById('2026001')).toEqual({ name: 'Ana Souza' });
  });

  it('retorna undefined para chave ausente e distingue exclusão presente vs ausente', () => {
    const repo = new MapRepository<string, number>();
    expect(repo.findById('9999999')).toBeUndefined();

    repo.save('2026001', 1);
    expect(repo.delete('2026001')).toBe(true);
    expect(repo.delete('2026001')).toBe(false);
    expect(repo.size).toBe(0);
  });
});

describe('QueryCache<K, V>', () => {
  it('armazena, recupera, invalida e preserva resultado zero como entrada válida', () => {
    const cache = new QueryCache<string, number>();

    expect(cache.has('REDES')).toBe(false);
    cache.set('REDES', 0);

    expect(cache.has('REDES')).toBe(true);
    expect(cache.get('REDES')).toBe(0);

    expect(cache.invalidate('REDES')).toBe(true);
    expect(cache.has('REDES')).toBe(false);
    expect(cache.get('REDES')).toBeUndefined();
  });
});
