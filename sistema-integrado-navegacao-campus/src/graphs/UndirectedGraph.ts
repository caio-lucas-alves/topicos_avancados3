import { QueueContract } from "../collections/QueueContract.js";

export class UndirectedGraph<T> {
  private readonly adjacency = new Map<T, Set<T>>();

  addVertex(vertex: T): void {
    if (!this.adjacency.has(vertex)) {
      this.adjacency.set(vertex, new Set<T>());
    }
  }

  addEdge(first: T, second: T): void {
    this.addVertex(first);
    this.addVertex(second);

    this.adjacency.get(first)!.add(second);
    this.adjacency.get(second)!.add(first);
  }

  getVertices(): T[] {
    return Array.from(this.adjacency.keys());
  }

  breadthFirstSearch(start: T, queue: QueueContract<T>): T[] {
    if (!this.adjacency.has(start)) return [];

    const visited = new Set<T>();
    const order: T[] = [];

    visited.add(start);
    queue.enqueue(start);

    while (!queue.isEmpty()) {
      const current = queue.dequeue()!;
      order.push(current);

      for (const neighbor of this.adjacency.get(current) ?? []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.enqueue(neighbor);
        }
      }
    }

    return order;
  }

  shortestUnweightedPath(
    start: T,
    destination: T,
    queue: QueueContract<T>
  ): T[] | null {
    if (!this.adjacency.has(start) || !this.adjacency.has(destination)) {
      return null;
    }

    const visited = new Set<T>([start]);
    const previous = new Map<T, T>();
    queue.enqueue(start);

    while (!queue.isEmpty()) {
      const current = queue.dequeue()!;

      if (current === destination) break;

      for (const neighbor of this.adjacency.get(current) ?? []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          previous.set(neighbor, current);
          queue.enqueue(neighbor);
        }
      }
    }

    if (!visited.has(destination)) return null;

    const path: T[] = [];
    let current: T | undefined = destination;

    while (current !== undefined) {
      path.unshift(current);
      if (current === start) break;
      current = previous.get(current);
    }

    return path[0] === start ? path : null;
  }
}
