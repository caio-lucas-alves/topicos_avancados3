import { DomainError } from '../errors/DomainError';
import { InvalidEnrollmentError } from '../errors/InvalidEnrollmentError';

export function normalizeAndValidateEnrollment(raw: string): string {
  const normalized = raw.trim();
  if (!/^\d{7}$/.test(normalized)) {
    throw new InvalidEnrollmentError(raw);
  }
  return normalized;
}

export function normalizeRequiredText(raw: string, fieldLabel: string): string {
  const normalized = raw.trim();
  if (normalized.length === 0) {
    throw new DomainError(`O campo "${fieldLabel}" não pode ficar vazio.`);
  }
  return normalized;
}

export function normalizeCourseKey(raw: string): string {
  return normalizeRequiredText(raw, 'Curso').toUpperCase();
}

export function normalizeSectorCode(raw: string): string {
  return normalizeRequiredText(raw, 'Setor').toUpperCase();
}
