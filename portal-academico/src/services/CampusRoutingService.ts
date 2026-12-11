import { SectorNotFoundError } from '../domain/errors/SectorNotFoundError';
import { normalizeSectorCode } from '../domain/validators/DomainValidators';
import { UndirectedGraph } from '../graphs/UndirectedGraph';

export class CampusRoutingService {
  constructor(private readonly graph: UndirectedGraph) {}

  static createDefaultCampusGraph(): UndirectedGraph {
    const graph = new UndirectedGraph();
    const vertices = [
      'PORTARIA',
      'PÁTIO',
      'DIATINF',
      'LABORATÓRIOS',
      'BIBLIOTECA',
      'REFEITÓRIO',
      'SETOR_ISOLADO'
    ];

    for (const v of vertices) {
      graph.addVertex(v);
    }

    graph.addEdge('PORTARIA', 'PÁTIO');
    graph.addEdge('PÁTIO', 'DIATINF');
    graph.addEdge('DIATINF', 'LABORATÓRIOS');
    graph.addEdge('PÁTIO', 'BIBLIOTECA');
    graph.addEdge('BIBLIOTECA', 'REFEITÓRIO');
    graph.addEdge('REFEITÓRIO', 'PÁTIO');
    graph.addEdge('LABORATÓRIOS', 'BIBLIOTECA');

    return graph;
  }

  findShortestRoute(rawOrigin: string, rawDestination: string): string[] | null {
    const origin = normalizeSectorCode(rawOrigin);
    const destination = normalizeSectorCode(rawDestination);

    if (!this.graph.hasVertex(origin)) {
      throw new SectorNotFoundError(origin);
    }
    if (!this.graph.hasVertex(destination)) {
      throw new SectorNotFoundError(destination);
    }

    return this.graph.shortestUnweightedPath(origin, destination);
  }

  listSectors(): string[] {
    return this.graph.getVertices();
  }
}
