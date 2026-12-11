import { beforeEach, describe, expect, it } from 'vitest';
import { DuplicateEnrollmentError } from '../../src/domain/errors/DuplicateEnrollmentError';
import { InvalidEnrollmentError } from '../../src/domain/errors/InvalidEnrollmentError';
import { SectorNotFoundError } from '../../src/domain/errors/SectorNotFoundError';
import { Student } from '../../src/domain/models/Student';
import { MapRepository } from '../../src/repositories/MapRepository';
import { AcademicPortalService } from '../../src/services/AcademicPortalService';
import { CampusRoutingService } from '../../src/services/CampusRoutingService';

describe('Fluxo Verificável do Portal Acadêmico (Etapas 1 a 15)', () => {
  let repository: MapRepository<string, Student>;
  let recomputeCalls: string[];
  let portal: AcademicPortalService;
  let routing: CampusRoutingService;

  beforeEach(() => {
    repository = new MapRepository<string, Student>();
    recomputeCalls = [];
    portal = new AcademicPortalService({
      repository,
      onCourseCountRecompute: (course) => recomputeCalls.push(course)
    });
    routing = new CampusRoutingService(CampusRoutingService.createDefaultCampusGraph());
  });

  it('executa todas as etapas obrigatórias com isolamento e determinismo', () => {
    // Etapa 1: Cadastrar 2026001, Ana Silva, TADS
    const ana = portal.registerStudent('  2026001 ', ' Ana Silva ', ' tads ');
    expect(ana).toEqual({ enrollment: '2026001', name: 'Ana Silva', course: 'TADS' });
    expect(repository.size).toBe(1);
    expect(portal.getIndexedEnrollmentsInOrder()).toEqual([2026001]);

    // Etapa 2: Contar estudantes de tads -> retorna 1 e armazena sob TADS
    expect(portal.countStudentsByCourse('tads')).toBe(1);
    expect(recomputeCalls).toEqual(['TADS']);

    // Etapa 3: Repetir contagem -> retorna 1 do cache sem recomputar
    expect(portal.countStudentsByCourse(' TADS ')).toBe(1);
    expect(recomputeCalls).toEqual(['TADS']);

    // Etapa 4: Cadastrar duplicata com espaços -> DuplicateEnrollmentError preservando estado
    let capturedError: unknown;
    try {
      portal.registerStudent(' 2026001 ', 'Outra Pessoa', 'TADS');
    } catch (err) {
      capturedError = err;
    }
    expect(capturedError).toBeInstanceOf(DuplicateEnrollmentError);
    expect((capturedError as DuplicateEnrollmentError).enrollment).toBe('2026001');
    expect(portal.findStudentByEnrollment('2026001')?.name).toBe('Ana Silva');
    expect(repository.size).toBe(1);

    // Etapa 5: Cadastrar 2026002, Bruno Lima, TADS -> invalida cache de TADS
    portal.registerStudent('2026002', 'Bruno Lima', 'TADS');
    expect(repository.size).toBe(2);

    // Etapa 6: Contar TADS novamente -> recomputa e retorna 2
    expect(portal.countStudentsByCourse('TADS')).toBe(2);
    expect(recomputeCalls).toEqual(['TADS', 'TADS']);

    // Etapa 7: Contar REDES sem estudantes -> retorna e cacheia 0
    expect(portal.countStudentsByCourse('redes')).toBe(0);
    expect(recomputeCalls).toEqual(['TADS', 'TADS', 'REDES']);
    expect(portal.countStudentsByCourse('REDES')).toBe(0);
    expect(recomputeCalls).toEqual(['TADS', 'TADS', 'REDES']); // acerto de cache para 0

    // Etapa 8: Cadastrar matrícula inválida 2026A03 -> InvalidEnrollmentError sem efeitos
    expect(() => portal.registerStudent('2026A03', 'Carlos', 'TADS')).toThrow(
      InvalidEnrollmentError
    );
    expect(repository.size).toBe(2);
    expect(portal.getIndexedEnrollmentsInOrder()).toEqual([2026001, 2026002]);

    // Etapa 9: Consultar matrícula válida inexistente 9999999 -> undefined
    expect(portal.findStudentByEnrollment('9999999')).toBeUndefined();

    // Etapa 10: Alterar nome Ana -> Ana Souza -> Ana Costa e desfazer uma vez
    portal.updateStudentName('2026001', 'Ana Souza');
    portal.updateStudentName('2026001', 'Ana Costa');
    expect(portal.getHistorySize()).toBe(2);

    const undone = portal.undoLastNameChange();
    expect(undone?.name).toBe('Ana Souza');
    expect(portal.findStudentByEnrollment('2026001')?.name).toBe('Ana Souza');
    expect(portal.getHistorySize()).toBe(1);

    // Etapa 11: Enfileirar chamados 101, 102, 103 e atender 4 vezes
    portal.enqueueTicket(101, 'Chamado 101');
    portal.enqueueTicket(102, 'Chamado 102');
    portal.enqueueTicket(103, 'Chamado 103');

    expect(portal.dequeueNextTicket()?.id).toBe(101);
    expect(portal.dequeueNextTicket()?.id).toBe(102);
    expect(portal.dequeueNextTicket()?.id).toBe(103);
    expect(portal.dequeueNextTicket()).toBeUndefined();

    // Etapa 12: Rota PORTARIA até LABORATÓRIOS -> 3 arestas / 4 vértices
    const routeToLabs = routing.findShortestRoute('portaria', 'laboratórios');
    expect(routeToLabs).not.toBeNull();
    expect(routeToLabs).toHaveLength(4);
    expect(routeToLabs![0]).toBe('PORTARIA');
    expect(routeToLabs![3]).toBe('LABORATÓRIOS');
    expect(['DIATINF', 'BIBLIOTECA']).toContain(routeToLabs![2]);

    // Etapa 13: Rota PORTARIA até SETOR_ISOLADO -> null
    expect(routing.findShortestRoute('PORTARIA', 'SETOR_ISOLADO')).toBeNull();

    // Etapa 14: Rota PORTARIA até INEXISTENTE -> SectorNotFoundError
    expect(() => routing.findShortestRoute('PORTARIA', 'INEXISTENTE')).toThrow(
      SectorNotFoundError
    );

    // Etapa 15: Percurso inOrder da BST sem duplicidade nem matrícula inválida
    expect(portal.getIndexedEnrollmentsInOrder()).toEqual([2026001, 2026002]);
  });

  it.each([
    { raw: '123456', reason: '6 dígitos' },
    { raw: '12345678', reason: '8 dígitos' },
    { raw: '2026A03', reason: 'caractere alfabético' },
    { raw: '   ', reason: 'apenas espaços' }
  ])('rejeita matrícula inválida ($reason): "$raw"', ({ raw }) => {
    expect(() => portal.registerStudent(raw, 'Teste', 'TADS')).toThrow(InvalidEnrollmentError);
    expect(repository.size).toBe(0);
  });
});
