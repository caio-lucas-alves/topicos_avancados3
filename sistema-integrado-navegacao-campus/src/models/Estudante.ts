export class Estudante {
  private readonly notas: number[] = [];

  constructor(
    public readonly matricula: string,
    public nome: string,
    public curso: string
  ) {}

  adicionarNota(nota: number): void {
    if (!Number.isFinite(nota) || nota < 0 || nota > 10) {
      throw new Error("A nota deve estar entre 0 e 10.");
    }
    this.notas.push(nota);
  }

  calcularMedia(): number {
    if (this.notas.length === 0) return 0;
    const soma = this.notas.reduce((total, nota) => total + nota, 0);
    return Number((soma / this.notas.length).toFixed(1));
  }

  listarNotas(): number[] {
    return [...this.notas];
  }

  toString(): string {
    return `${this.matricula}: ${this.nome} (${this.curso})`;
  }
}
