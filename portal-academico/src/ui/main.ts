import { DomainError } from '../domain/errors/DomainError';
import { DuplicateEnrollmentError } from '../domain/errors/DuplicateEnrollmentError';
import { InvalidEnrollmentError } from '../domain/errors/InvalidEnrollmentError';
import { SectorNotFoundError } from '../domain/errors/SectorNotFoundError';
import { Student } from '../domain/models/Student';
import { MapRepository } from '../repositories/MapRepository';
import { AcademicPortalService } from '../services/AcademicPortalService';
import { CampusRoutingService } from '../services/CampusRoutingService';

const portalService = new AcademicPortalService({
  repository: new MapRepository<string, Student>()
});

const routingService = new CampusRoutingService(
  CampusRoutingService.createDefaultCampusGraph()
);

type FeedbackLevel = 'ok' | 'warn' | 'err';

function setFeedback(elementId: string, level: FeedbackLevel, message: string): void {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.className = `feedback ${level}`;
  el.textContent = message;
}

/**
 * Política de apresentação e propagação de erros:
 * - Erros de domínio (`DomainError`) são capturados e exibidos com feedback semântico.
 * - Falhas inesperadas não são convertidas em sucesso: são registradas no console
 *   e exibidas como erro interno inesperado.
 */
function handleAction(outputId: string, action: () => void): void {
  try {
    action();
  } catch (error: unknown) {
    if (error instanceof DuplicateEnrollmentError) {
      setFeedback(outputId, 'err', `Duplicidade rejeitada: matrícula ${error.enrollment} já existe.`);
      return;
    }
    if (error instanceof InvalidEnrollmentError) {
      setFeedback(outputId, 'err', error.message);
      return;
    }
    if (error instanceof SectorNotFoundError) {
      setFeedback(outputId, 'err', `Setor inexistente: "${error.sector}" não está cadastrado.`);
      return;
    }
    if (error instanceof DomainError) {
      setFeedback(outputId, 'err', error.message);
      return;
    }

    console.error('[PortalAcadêmico] Falha inesperada não tratada:', error);
    setFeedback(outputId, 'err', 'Erro inesperado no sistema. Verifique o console para diagnóstico.');
  }
}

document.getElementById('form-register')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const enrollment = (document.getElementById('reg-enrollment') as HTMLInputElement).value;
  const name = (document.getElementById('reg-name') as HTMLInputElement).value;
  const course = (document.getElementById('reg-course') as HTMLInputElement).value;

  handleAction('out-register', () => {
    const student = portalService.registerStudent(enrollment, name, course);
    setFeedback(
      'out-register',
      'ok',
      `Estudante cadastrado: ${student.enrollment} — ${student.name} (${student.course}).`
    );
  });
});

document.getElementById('form-search')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const enrollment = (document.getElementById('search-enrollment') as HTMLInputElement).value;

  handleAction('out-search', () => {
    const student = portalService.findStudentByEnrollment(enrollment);
    if (!student) {
      setFeedback(
        'out-search',
        'warn',
        `Nenhum estudante encontrado para a matrícula ${enrollment.trim()}.`
      );
      return;
    }
    setFeedback(
      'out-search',
      'ok',
      `Encontrado: ${student.enrollment} — ${student.name} (${student.course}).`
    );
  });
});

document.getElementById('form-rename')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const enrollment = (document.getElementById('rename-enrollment') as HTMLInputElement).value;
  const newName = (document.getElementById('rename-new') as HTMLInputElement).value;

  handleAction('out-rename', () => {
    const updated = portalService.updateStudentName(enrollment, newName);
    setFeedback(
      'out-rename',
      'ok',
      `Nome atualizado para "${updated.name}". Histórico: ${portalService.getHistorySize()} item(ns).`
    );
  });
});

document.getElementById('btn-undo')?.addEventListener('click', () => {
  handleAction('out-rename', () => {
    const restored = portalService.undoLastNameChange();
    if (!restored) {
      setFeedback('out-rename', 'warn', 'Não há alterações de nome no histórico para desfazer.');
      return;
    }
    setFeedback(
      'out-rename',
      'ok',
      `Alteração desfeita. Nome restaurado para "${restored.name}" (${restored.enrollment}).`
    );
  });
});

document.getElementById('form-count')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const course = (document.getElementById('count-course') as HTMLInputElement).value;

  handleAction('out-count', () => {
    const total = portalService.countStudentsByCourse(course);
    setFeedback(
      'out-count',
      'ok',
      `Total de estudantes em ${course.trim().toUpperCase()}: ${total}.`
    );
  });
});

document.getElementById('form-ticket')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = Number((document.getElementById('ticket-id') as HTMLInputElement).value);
  const desc = (document.getElementById('ticket-desc') as HTMLInputElement).value;

  handleAction('out-ticket', () => {
    const ticket = portalService.enqueueTicket(id, desc);
    setFeedback(
      'out-ticket',
      'ok',
      `Chamado #${ticket.id} enfileirado. Tamanho da fila: ${portalService.getQueueSize()}.`
    );
  });
});

document.getElementById('btn-dequeue')?.addEventListener('click', () => {
  handleAction('out-ticket', () => {
    const next = portalService.dequeueNextTicket();
    if (!next) {
      setFeedback('out-ticket', 'warn', 'Fila vazia: nenhum chamado aguardando atendimento.');
      return;
    }
    setFeedback('out-ticket', 'ok', `Atendendo chamado #${next.id}: ${next.description}.`);
  });
});

document.getElementById('form-route')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const origin = (document.getElementById('route-origin') as HTMLInputElement).value;
  const destination = (document.getElementById('route-destination') as HTMLInputElement).value;

  handleAction('out-route', () => {
    const path = routingService.findShortestRoute(origin, destination);
    if (path === null) {
      setFeedback(
        'out-route',
        'warn',
        `Setores válidos, porém desconectados: não há rota entre ${origin.trim().toUpperCase()} e ${destination.trim().toUpperCase()}.`
      );
      return;
    }
    setFeedback(
      'out-route',
      'ok',
      `Rota (${path.length - 1} aresta(s)): ${path.join(' → ')}`
    );
  });
});
