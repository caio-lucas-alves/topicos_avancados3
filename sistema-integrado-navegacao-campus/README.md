# Sistema Integrado de Navegação e Consulta do Campus

Protótipo acadêmico em TypeScript que demonstra o uso de Map, Set, BST,
grafo não dirigido, fila FIFO e busca em largura (BFS).

## Requisitos

- Node.js 20 ou superior
- npm

## Como executar

```bash
npm install
npm run dev
```

## Como compilar

```bash
npm run build
npm start
```

## Organização

- `collections`: fila FIFO e contrato da fila.
- `repositories`: contrato genérico e repositório em memória baseado em Map.
- `trees`: árvore binária de busca numérica.
- `graphs`: grafo não dirigido e BFS.
- `cache`: cache de resultados acadêmicos baseado em Map.
- `models`: modelos Estudante e Chamado.
- `app.ts`: demonstração integrada de todos os requisitos.
