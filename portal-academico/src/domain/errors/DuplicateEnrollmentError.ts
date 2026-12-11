import { DomainError } from './DomainError';

export class DuplicateEnrollmentError extends DomainError {
  public readonly enrollment: string;

  constructor(enrollment: string) {
    super(`A matrícula ${enrollment} já está cadastrada no sistema.`);
    this.enrollment = enrollment;
  }
}
