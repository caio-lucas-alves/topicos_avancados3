# Portal Acadêmico — Protótipo Didático em TypeScript

Protótipo acadêmico desenvolvido em TypeScript (`strict: true`) demonstrando separação arquitetural entre estruturas de dados, regras de domínio, serviços de coordenação e interface web.

## Comandos de Execução

```bash
# Instalar dependências
npm install

# Verificação de tipos (TypeScript strict)
npm run typecheck

# Executar suíte de testes unitários e de integração (Vitest)
npm test

# Iniciar servidor de desenvolvimento da interface web
npm run dev
```

## Decisões Arquiteturais e Limitações Documentadas

1. **Identidade Textual vs. Índice Numérico (`NumericBST`)**:
   - A matrícula oficial é armazenada como `string` de exatos 7 dígitos (`"0123456"`).
   - A `NumericBST` converte a matrícula para `number` apenas como índice auxiliar ordenado em memória. Essa conversão descarta zeros à esquerda (`Number("0123456") === 123456`), razão pela qual a árvore nunca é usada como fonte primária de identidade.
2. **Contratos de Repositório vs. Serviço**:
   - `MapRepository.save(key, value)` executa *upsert* (atualização direta).
   - `AcademicPortalService.registerStudent(...)` impõe unicidade e lança `DuplicateEnrollmentError` sem sobrescrever registros existentes.
3. **Ausência de Transações Distribuídas**:
   - O serviço valida todas as regras de domínio antes de mutar estado em memória (repositório, BST e cache). Em ambiente de produção com persistência externa, seria necessário controle transacional atômico (Unit of Work / banco relacional).
4. **Política de Tratamento e Propagação de Erros**:
   - Erros esperados de negócio herdam de `DomainError` (`InvalidEnrollmentError`, `DuplicateEnrollmentError`, `SectorNotFoundError`) e são convertidos na camada de apresentação (`src/ui/main.ts`) em mensagens claras.
   - Exceções imprevistas não são silenciadas: são registradas via `console.error` e sinalizadas como falha interna.
5. **Contagem dos Casos Parametrizados**:
   - No Vitest, cada entrada declarada em `it.each([...])` gera e contabiliza 1 caso de teste individual no relatório de execução.
