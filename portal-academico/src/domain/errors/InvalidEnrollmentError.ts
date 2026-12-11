import { DomainError } from './DomainError';

export class InvalidEnrollmentError extends DomainError {
  public readonly rawEnrollment: string;

  constructor(rawEnrollment: string, message?: string) {
    super(
      message ??
        `Matrícula inválida "${rawEnrollment}". Deve conter exatamente 7 dígitos numéricos.`
    );
    this.rawEnrollment = rawEnrollment;
  }
}
