export type StatusChamado = "ABERTO" | "EM_ATENDIMENTO" | "FINALIZADO";

export class Chamado {
  private statusAtual: StatusChamado = "ABERTO";

  constructor(
    public readonly id: number,
    public descricao: string
  ) {}

  get status(): StatusChamado {
    return this.statusAtual;
  }

  iniciarAtendimento(): void {
    if (this.statusAtual !== "ABERTO") {
      throw new Error("Somente chamados abertos podem iniciar atendimento.");
    }
    this.statusAtual = "EM_ATENDIMENTO";
  }

  finalizar(): void {
    if (this.statusAtual !== "EM_ATENDIMENTO") {
      throw new Error("Somente chamados em atendimento podem ser finalizados.");
    }
    this.statusAtual = "FINALIZADO";
  }

  toString(): string {
    return `${this.descricao} [${this.statusAtual}]`;
  }
}
