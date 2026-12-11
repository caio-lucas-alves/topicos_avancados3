import { Queue } from '../collections/Queue';

export class UndirectedGraph {
  private readonly adjacency = new Map<string, Set<string>>();

  addVertex(vertex: string): void {
    if (!this.adjacency.has(vertex)) {
      this.adjacency.set(vertex, new Set<string>());
    }
  }

  hasVertex(vertex: string): boolean {
    return this.adjacency.has(vertex);
  }

  addEdge(a: string, b: string): void {
    this.addVertex(a);
    this.addVertex(b);
    this.adjacency.get(a)!.add(b);
    this.adjacency.get(b)!.add(a);
  }

  getNeighbors(vertex: string): string[] {
    const neighbors = this.adjacency.get(vertex);
    return neighbors ? Array.from(neighbors) : [];
  }

  getVertices(): string[] {
    return Array.from(this.adjacency.keys());
  }

  /**
   * Retorna o menor caminho não ponderado via BFS.
   * Contrato: retorna `null` se algum vértice não existir ou se não houver caminho.
   */
  shortestUnweightedPath(origin: string, destination: string): string[] | null {
    if (!this.adjacency.has(origin) || !this.adjacency.has(destination)) {
      return null;
    }

    if (origin === destination) {
      return [origin];
    }

    const queue = new Queue<string>();
    const visited = new Set<string>([origin]);
    const parent = new Map<string, string>();

    queue.enqueue(origin);

    while (!queue.isEmpty()) {
      const current = queue.dequeue()!;
      if (current === destination) {
        return this.reconstructPath(parent, origin, destination);
      }

      const neighbors = this.adjacency.get(current)!;
      for (const next of neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          parent.set(next, current);
          queue.enqueue(next);
        }
      }
    }

    return null;
  }

  private reconstructPath(
    parent: Map<string, string>,
    origin: string,
    destination: string
  ): string[] {
    const path: string[] = [];
    let current: string | undefined = destination;
    while (current !== undefined) {
      path.push(current);
      if (current === origin) break;
      current = parent.get(current);
    }
    return path.reverse();
  }
}
