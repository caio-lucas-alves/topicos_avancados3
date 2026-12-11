import { describe, expect, it } from 'vitest';
import { UndirectedGraph } from '../../src/graphs/UndirectedGraph';
import { NumericBST } from '../../src/trees/NumericBST';

describe('NumericBST', () => {
  it('calcula altura em arestas (-1 vazia, 0 folha) e rejeita duplicatas', () => {
    const bst = new NumericBST();
    expect(bst.height()).toBe(-1);

    expect(bst.insert(2026005)).toBe(true);
    expect(bst.height()).toBe(0);

    expect(bst.insert(2026005)).toBe(false);
    expect(bst.insert(2026001)).toBe(true);
    expect(bst.insert(2026009)).toBe(true);
    expect(bst.insert(2026012)).toBe(true);

    expect(bst.height()).toBe(2);
    expect(bst.inOrder()).toEqual([2026001, 2026005, 2026009, 2026012]);
  });
});

describe('UndirectedGraph', () => {
  it('não duplica vizinhos em arestas repetidas e retorna [origem] quando origem === destino', () => {
    const graph = new UndirectedGraph();
    graph.addEdge('PORTARIA', 'PÁTIO');
    graph.addEdge('PORTARIA', 'PÁTIO');

    expect(graph.getNeighbors('PORTARIA')).toEqual(['PÁTIO']);
    expect(graph.shortestUnweightedPath('PORTARIA', 'PORTARIA')).toEqual(['PORTARIA']);
    expect(graph.shortestUnweightedPath('PORTARIA', 'INEXISTENTE')).toBeNull();
  });
});
