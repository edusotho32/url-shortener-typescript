# URL Shortener em TypeScript

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-1.3-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![SQLite](https://img.shields.io/badge/SQLite-embedded-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![CI](https://github.com/edusotho32/url-shortener-typescript/actions/workflows/ci.yml/badge.svg)](https://github.com/edusotho32/url-shortener-typescript/actions/workflows/ci.yml)

Aplicação acadêmica full stack para criar códigos curtos, persistir URLs em SQLite, redirecionar acessos e contabilizar cliques. A versão de portfólio enfatiza separação de responsabilidades, persistência testável e tratamento explícito de erros HTTP.

## Problema de engenharia

Um encurtador simples ainda precisa resolver colisões de código, validação de entrada, unicidade no banco, contagem consistente de acessos e isolamento dos testes. O repositório implementa essas regras sem framework HTTP, usando as APIs nativas do Bun.

```mermaid
flowchart LR
    B[Navegador] -->|POST /api/shorten| H[Handler HTTP]
    H --> V[Validação e geração de código]
    V --> R[Repositório]
    R --> S[(SQLite)]
    B -->|GET /:code| H
    H -->|302 + incrementa contador| B
```

## Executar localmente

Requer Bun 1.3 ou superior.

```powershell
bun install
bun run dev
```

A aplicação fica disponível em [http://localhost:3000](http://localhost:3000). Copie `.env.example` para `.env` somente se quiser alterar a porta ou o caminho do banco.

## Testes e verificação de tipos

```powershell
bun test
bun run typecheck
```

Os testes usam SQLite em memória e cobrem validação, persistência, criação, conflito de código, redirecionamento e incremento de acesso.

## Endpoints

| Método | Rota | Resultado |
|---|---|---|
| `POST` | `/api/shorten` | cria código automático ou personalizado |
| `GET` | `/api/urls` | lista URLs em ordem decrescente |
| `GET` | `/:code` | registra o acesso e responde com `302` |

Exemplo de corpo:

```json
{
  "originalUrl": "https://example.com/documentation",
  "code": "Docs42"
}
```

## Estrutura

```text
src/app.ts          regras HTTP sem iniciar servidor
src/repository.ts   persistência SQLite
src/validation.ts   validação e geração de código
src/index.ts        composição e ciclo de vida
test/               testes isolados
public/             interface web
```

## Decisões de segurança e escopo

- o frontend usa `textContent`, não HTML persistido, ao renderizar URLs;
- `.env`, bancos locais e dependências não entram no Git;
- o projeto aceita apenas URLs HTTP(S), mas não implementa bloqueio de destinos internos; não deve ser exposto como serviço público sem política antiabuso, rate limiting e observabilidade;
- veja [PROVENANCE.md](PROVENANCE.md) antes de descrever a origem acadêmica.
