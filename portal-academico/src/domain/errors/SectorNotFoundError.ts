import { DomainError } from './DomainError';

export class SectorNotFoundError extends DomainError {
  public readonly sector: string;

  constructor(sector: string) {
    super(`Setor não encontrado no mapa do campus: "${sector}".`);
    this.sector = sector;
  }
}
