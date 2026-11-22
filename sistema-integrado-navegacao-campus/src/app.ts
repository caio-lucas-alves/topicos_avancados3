import { Queue } from "./collections/Queue.js";
import { InMemoryRepository } from "./repositories/InMemoryRepository.js";
import { NumericBST } from "./trees/NumericBST.js";
import { UndirectedGraph } from "./graphs/UndirectedGraph.js";
import { QueryCache, ResultadoConsulta } from "./cache/AcademicResultCache.js";
import { Estudante } from "./models/Estudante.js";
import { Chamado } from "./models/Chamado.js";

const studentRepository = new InMemoryRepository<string, Estudante>();
const callRepository = new InMemoryRepository<number, Chamado>();

const students = [
  new Estudante("2026003", "Carla Lima", "TADS"),
  new Estudante("2026001", "Ana Silva", "TADS"),
  new Estudante("2026005", "Diego Santos", "Redes"),
  new Estudante("2026002", "Bruno Souza", "TADS"),
  new Estudante("2026004", "Elisa Rocha", "Redes")
];

for (const student of students) {
  studentRepository.save(student.matricula, student);
}

const call1 = new Chamado(101, "Conta bloqueada");
const call2 = new Chamado(102, "Acesso ao laboratório");
call2.iniciarAtendimento();

callRepository.save(call1.id, call1);
callRepository.save(call2.id, call2);

console.log("=== REPOSITÓRIOS ===");
const foundStudent = studentRepository.findById("2026001");
console.log(`Estudante 2026001: ${foundStudent?.toString() ?? "não encontrado"}`);
console.log(`Estudante 9999999: ${studentRepository.findById("9999999")?.toString() ?? "não encontrado"}`);

const foundCall = callRepository.findById(101);
console.log(`Chamado 101: ${foundCall?.toString() ?? "não encontrado"}`);
console.log(`Chamado 999: ${callRepository.findById(999)?.toString() ?? "não encontrado"}`);

console.log("\n=== SETORES E SET ===");
const sectors = new Set<string>([
  "PORTARIA",
  "PÁTIO",
  "DIATINF",
  "BIBLIOTECA",
  "LABORATÓRIOS",
  "AUDITÓRIO",
  "RESTAURANTE",
  "GINÁSIO"
]);

const sizeBeforeDuplicate = sectors.size;
sectors.add("DIATINF");
console.log(`Setores únicos: ${sectors.size}`);
console.log(`Duplicar DIATINF alterou o tamanho? ${sectors.size !== sizeBeforeDuplicate}`);

console.log("\n=== ÍNDICE BST ===");
const bst = new NumericBST();
for (const registration of [2026003, 2026001, 2026005, 2026002, 2026004]) {
  bst.insert(registration);
}
const duplicateAccepted = bst.insert(2026001);
console.log(`Matrículas em ordem: ${bst.inOrder().join(", ")}`);
console.log(`Altura: ${bst.height()}`);
console.log(`Contém 2026004? ${bst.contains(2026004)}`);
console.log(`Inserção duplicada aceita? ${duplicateAccepted}`);

console.log("\n=== CACHE ===");
const resultCache = new QueryCache<string, ResultadoConsulta>();
let sourceQueries = 0;

function consultAcademicResult(registration: string): ResultadoConsulta {
  const cached = resultCache.get(registration);
  if (cached !== undefined) return cached;

  sourceQueries++;
  const student = studentRepository.findById(registration);
  const result: ResultadoConsulta = { media: student ? 8.4 : 0 };
  resultCache.set(registration, result);
  return result;
}

const firstResult = consultAcademicResult("2026001");
console.log(`Primeira consulta: média ${firstResult.media.toFixed(1)}`);
const secondResult = consultAcademicResult("2026001");
console.log(`Segunda consulta: média ${secondResult.media.toFixed(1)}`);
console.log(`Consultas à fonte: ${sourceQueries}`);
console.log(`Métricas: ${JSON.stringify(resultCache.getMetrics())}`);
console.log(`Cache invalidado? ${resultCache.invalidate("2026001")}`);
console.log(`Cache possui 2026001? ${resultCache.has("2026001")}`);

console.log("\n=== GRAFO E BFS ===");
const campusGraph = new UndirectedGraph<string>();

campusGraph.addEdge("PORTARIA", "PÁTIO");
campusGraph.addEdge("PÁTIO", "DIATINF");
campusGraph.addEdge("PÁTIO", "BIBLIOTECA");
campusGraph.addEdge("DIATINF", "LABORATÓRIOS");
campusGraph.addEdge("BIBLIOTECA", "AUDITÓRIO");
campusGraph.addEdge("AUDITÓRIO", "RESTAURANTE");
campusGraph.addEdge("RESTAURANTE", "PÁTIO");
campusGraph.addVertex("GINÁSIO");

const bfsOrder = campusGraph.breadthFirstSearch("PORTARIA", new Queue<string>());
const route = campusGraph.shortestUnweightedPath(
  "PORTARIA",
  "LABORATÓRIOS",
  new Queue<string>()
);
const missingRoute = campusGraph.shortestUnweightedPath(
  "PORTARIA",
  "GINÁSIO",
  new Queue<string>()
);

console.log(`Ordem BFS: ${bfsOrder.join(" -> ")}`);
console.log(`Rota existente: ${route?.join(" -> ") ?? "não encontrada"}`);
console.log(`Rota inexistente: ${missingRoute?.join(" -> ") ?? "não encontrada"}`);
