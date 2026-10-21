# Proveniência

O ponto de partida foi uma atividade prática da disciplina de Desenvolvimento Web do curso de Sistemas de Informação do IFES. A pasta original continha uma API Bun/TypeScript, persistência SQLite, frontend e testes unitários.

Para publicação, a estrutura foi reorganizada em camadas, o banco dos testes passou a usar `:memory:`, o caminho do banco ficou configurável, foram adicionados testes do handler HTTP e a renderização do frontend deixou de inserir conteúdo persistido com `innerHTML`. O banco local, o arquivo `.env` e `node_modules` foram excluídos.

Este histórico deve ser descrito como projeto acadêmico evoluído e auditado, não como produto operando em produção.
