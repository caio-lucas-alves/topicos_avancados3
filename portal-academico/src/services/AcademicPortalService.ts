import { QueryCache } from '../cache/QueryCache';
import { Queue } from '../collections/Queue';
import { Stack } from '../collections/Stack';
import { DomainError } from '../domain/errors/DomainError';
import { DuplicateEnrollmentError } from '../domain/errors/DuplicateEnrollmentError';
import { Student } from '../domain/models/Student';
import { Ticket } from '../domain/models/Ticket';
import {
  normalizeAndValidateEnrollment,
  normalizeCourseKey,
  normalizeRequiredText
} from '../domain/validators/DomainValidators';
import { Repository } from '../repositories/Repository';
import { NumericBST } from '../trees/NumericBST';

export interface NameHistoryEntry {
  readonly enrollment: string;
  readonly previousName: string;
}

export class AcademicPortalService {
  private readonly repository: Repository<string, Student>;
  private readonly enrollmentIndex: NumericBST;
  private readonly courseCountCache: QueryCache<string, number>;
  private readonly nameHistory: Stack<NameHistoryEntry>;
  private readonly ticketQueue: Queue<Ticket>;
  private readonly onCourseCountRecompute?: (course: string) => void;

  constructor(deps: {
    repository: Repository<string, Student>;
    enrollmentIndex?: NumericBST;
    courseCountCache?: QueryCache<string, number>;
    nameHistory?: Stack<NameHistoryEntry>;
    ticketQueue?: Queue<Ticket>;
    onCourseCountRecompute?: (course: string) => void;
  }) {
    this.repository = deps.repository;
    this.enrollmentIndex = deps.enrollmentIndex ?? new NumericBST();
    this.courseCountCache = deps.courseCountCache ?? new QueryCache<string, number>();
    this.nameHistory = deps.nameHistory ?? new Stack<NameHistoryEntry>();
    this.ticketQueue = deps.ticketQueue ?? new Queue<Ticket>();
    this.onCourseCountRecompute = deps.onCourseCountRecompute;
  }

  /**
   * Coordena validação, unicidade, persistência, indexação na BST e invalidação de cache.
   * Valida todas as entradas antes de mutar qualquer estrutura.
   */
  registerStudent(rawEnrollment: string, rawName: string, rawCourse: string): Student {
    const enrollment = normalizeAndValidateEnrollment(rawEnrollment);
    const name = normalizeRequiredText(rawName, 'Nome');
    const course = normalizeCourseKey(rawCourse);

    if (this.repository.findById(enrollment) !== undefined) {
      throw new DuplicateEnrollmentError(enrollment);
    }

    const student: Student = { enrollment, name, course };
    this.repository.save(enrollment, student);
    this.enrollmentIndex.insert(Number(enrollment));
    this.courseCountCache.invalidate(course);

    return student;
  }

  findStudentByEnrollment(rawEnrollment: string): Student | undefined {
    const enrollment = normalizeAndValidateEnrollment(rawEnrollment);
    return this.repository.findById(enrollment);
  }

  updateStudentName(rawEnrollment: string, rawNewName: string): Student {
    const enrollment = normalizeAndValidateEnrollment(rawEnrollment);
    const newName = normalizeRequiredText(rawNewName, 'Novo nome');

    const existing = this.repository.findById(enrollment);
    if (!existing) {
      throw new DomainError(`Estudante com matrícula ${enrollment} não encontrado.`);
    }

    if (existing.name === newName) {
      return existing;
    }

    this.nameHistory.push({
      enrollment: existing.enrollment,
      previousName: existing.name
    });

    const updated: Student = { ...existing, name: newName };
    this.repository.save(enrollment, updated);
    return updated;
  }

  undoLastNameChange(): Student | undefined {
    const lastEntry = this.nameHistory.pop();
    if (!lastEntry) {
      return undefined;
    }

    const current = this.repository.findById(lastEntry.enrollment);
    if (!current) {
      return undefined;
    }

    const restored: Student = { ...current, name: lastEntry.previousName };
    this.repository.save(lastEntry.enrollment, restored);
    return restored;
  }

  countStudentsByCourse(rawCourse: string): number {
    const courseKey = normalizeCourseKey(rawCourse);

    if (this.courseCountCache.has(courseKey)) {
      return this.courseCountCache.get(courseKey)!;
    }

    this.onCourseCountRecompute?.(courseKey);
    const count = this.repository
      .findAll()
      .filter((student) => student.course === courseKey).length;

    this.courseCountCache.set(courseKey, count);
    return count;
  }

  enqueueTicket(id: number, rawDescription: string): Ticket {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DomainError('O identificador do chamado deve ser um inteiro positivo.');
    }
    const description = normalizeRequiredText(rawDescription, 'Descrição do chamado');
    const ticket: Ticket = { id, description };
    this.ticketQueue.enqueue(ticket);
    return ticket;
  }

  dequeueNextTicket(): Ticket | undefined {
    return this.ticketQueue.dequeue();
  }

  getIndexedEnrollmentsInOrder(): number[] {
    return this.enrollmentIndex.inOrder();
  }

  getHistorySize(): number {
    return this.nameHistory.size;
  }

  getQueueSize(): number {
    return this.ticketQueue.size;
  }
}
