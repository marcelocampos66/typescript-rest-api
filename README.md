<h1 align="center">TypeScript REST API</h1>

[![Generic badge](https://img.shields.io/badge/Develop-TypeScript-blue?style=for-the-badge&logo=appveyor)](https://shields.io/)
[![Generic badge](https://img.shields.io/badge/Develop-NodeJs-green?style=for-the-badge&logo=appveyor)](https://shields.io/)
[![Generic badge](https://img.shields.io/badge/Develop-Express-yellow?style=for-the-badge&logo=appveyor)](https://shields.io/)
[![Generic badge](https://img.shields.io/badge/Develop-MongoDB-green?style=for-the-badge&logo=appveyor)](https://shields.io/)
[![Generic badge](https://img.shields.io/badge/Develop-REST%20RESTful-red?style=for-the-badge&logo=appveyor)](https://shields.io/)
[![Generic badge](https://img.shields.io/badge/Develop-POO-pink?style=for-the-badge&logo=appveyor)](https://shields.io/)

<br/>

## Sobre o Projeto

Este projeto é uma **API RESTful** desenvolvida em **TypeScript** com foco em boas práticas de engenharia de software, arquitetura limpa e escalabilidade.

A API fornece um serviço de gerenciamento de usuários com funcionalidades como **cadastro (sign-up)**, **criação**, **listagem paginada**, **busca por ID** e **atualização de perfil**, além de contar com **autenticação e autorização via JWT**.

## Stack Tecnológica

| Tecnologia | Finalidade |
|---|---|
| **TypeScript** | Linguagem principal, garantindo tipagem estática |
| **Express** | Framework HTTP para exposição dos endpoints REST |
| **MongoDB / Mongoose** | Banco de dados NoSQL e ODM para persistência |
| **RabbitMQ (amqplib)** | Message broker para comunicação assíncrona via consumers |
| **JWT (jsonwebtoken)** | Autenticação e geração de tokens |
| **Zod** | Validação de dados de entrada das requisições |
| **tsyringe** | Container de Inversão de Dependência (IoC/DI) |
| **Winston** | Logger estruturado da aplicação |
| **Docker** | Containerização para deploy |

## Arquitetura

O projeto segue princípios de **Clean Architecture** e **Domain-Driven Design (DDD)**, organizado em camadas bem definidas:

- **`src/application/`** — Ponto de entrada da aplicação (`server.ts`), composition root (`dependency-injection/`, que liga cada contrato à sua implementação), adaptadores (Express), e configurações (env, logger).
- **`src/core/`** — Núcleo da aplicação contendo classes base (`Controller`, `Service`), protocolos/interfaces, container e tokens de injeção de dependência, middlewares reutilizáveis (autenticação, autorização, validação, content-type) e tratamento padronizado de erros HTTP.
- **`src/data/`** — Camada de protocolos de dados, definindo contratos para broker servers, criptografia, banco de dados e auditoria.
- **`src/domains/`** — Domínios de negócio versionados (`v1/`). O domínio de **Users** contém entidades, controllers, services, repositories, use-cases, consumers, validators e subdomínios (autenticação).
- **`src/infra/`** — Implementações concretas de infraestrutura: conexão com MongoDB, servidor RabbitMQ e criptografia.
- **`src/routes/`** — Configuração centralizada de rotas.

## Padrões e Práticas

- **Inversão de Dependência (DI):** `tsyringe` com tokens para registrar e resolver dependências, desacoplando as camadas.
- **Repository Pattern:** Interfaces genéricas (`FindByIdRepository`, `ListRepository`, `PaginateRepository`, `CreateRepository`, `UpdateRepository`, etc.) garantem independência de implementação de banco.
- **Base Classes:** Classes genéricas `Service<T>` e `Controller` fornecem implementações reutilizáveis.
- **Middlewares encadeáveis:** Autenticação, autorização, validação e content-type como middlewares composíveis nas rotas.
- **Validação desacoplada:** O `core` valida qualquer schema que siga o [Standard Schema](https://standardschema.dev) (Zod, Valibot, ArkType), sem depender de nenhuma biblioteca. Os domínios escrevem seus schemas em Zod e os passam direto para o `RequestValidatorMiddleware`.
- **Event-driven:** Integração com RabbitMQ para processamento assíncrono de eventos (ex: `UserCreatedConsumer`).
- **Versionamento de API:** Rotas organizadas sob `/v1/`, permitindo evolução sem quebrar contratos.
- **Suporte a transações:** Operações críticas executáveis de forma transacional no MongoDB.
- **Auditoria opcional por collection:** repositórios que estendem `MongoAuditedRepository` registram autor, data e o antes e depois de cada alteração.
- **Docker-ready:** Dockerfiles para produção e desenvolvimento.

## Endpoints Disponíveis

Prefixo: `/{APP_NAME}/v1` (ex.: `/rest-api/v1`). "Permissão" indica o que o perfil do usuário precisa conceder; "token" indica só autenticação.

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| `POST` | `/auth` | Login; devolve `accessToken`, `refreshToken` e `expiresIn` | público |
| `POST` | `/auth/refresh` | Troca o `refreshToken` por um novo par de tokens | público |
| `POST` | `/auth/logout` | Encerra a sessão atual | token |
| `POST` | `/auth/logout-all` | Encerra todas as sessões do usuário | token |
| `POST` | `/users/sign-up` | Cadastro público (recebe o perfil `default`) | público |
| `POST` | `/users` | Criação de usuário (transacional; recebe o perfil `default`) | `users:create` |
| `GET` | `/users` | Listagem paginada de usuários (cache privado, revalidado a cada request via ETag) | `users:read` |
| `GET` | `/users/:userId` | Busca de usuário por ID | `users:read` |
| `PUT` | `/users/profile` | Atualiza os dados do próprio usuário (nome, e-mail, senha) | token |
| `PUT` | `/users/:userId/profiles` | Define os perfis de permissão do usuário | `users:assign-profile` |
| `DELETE` | `/users/:userId` | Desativa o usuário e encerra as sessões dele | `users:disable` |
| `GET` | `/permissions` | Catálogo de permissões | `profiles:read` |
| `GET` | `/profiles` | Listagem paginada de perfis | `profiles:read` |
| `GET` | `/profiles/:profileId` | Busca de perfil por ID | `profiles:read` |
| `POST` | `/profiles` | Criação de perfil | `profiles:create` |
| `PUT` | `/profiles/:profileId` | Atualização de perfil | `profiles:update` |
| `DELETE` | `/profiles/:profileId` | Desativação de perfil (recusada se estiver em uso) | `profiles:delete` |

As listagens paginadas aceitam `page` (padrão `1`) e `size` (padrão `10`, máximo `100`) na query string; ambos
são opcionais e precisam ser inteiros positivos.

## Autenticação e sessões

- O `POST /auth` abre uma **sessão** e devolve:
  - `accessToken`: JWT de curta duração (`ACCESS_TOKEN_TTL_SECONDS`, padrão 600s), com `{ id, sid }`.
    Vai no header `Authorization: Bearer <token>`;
  - `refreshToken`: opaco, válido pela duração da sessão (`REFRESH_TOKEN_TTL_SECONDS`, padrão 30 dias,
    contados do login);
  - `expiresIn`: duração do access token, em segundos.
- **Quando uma requisição receber 401**, o cliente chama `POST /auth/refresh` com
  `{ "refreshToken": "..." }`, recebe um par novo e repete a requisição. Cada refresh token só pode ser
  usado **uma vez**: usar um refresh antigo (ou adulterado) revoga a sessão inteira, porque indica roubo.
  Por isso, o cliente não deve chamar o refresh em paralelo com o mesmo token.
- O banco guarda só o hash (SHA-256) do refresh token; sessões vencidas são apagadas pelo índice TTL.
- As sessões são encerradas por: logout, logout-all, desativação do usuário e troca de senha (que
  encerra as outras sessões e mantém a atual). Um access token já emitido continua válido até expirar.
- Tokens sem `sid` (emitidos antes das sessões) são recusados com 401: é preciso fazer login de novo.

## Perfis e permissões

- Cada domínio declara suas permissões em `src/domains/v1/{domínio}/authorization/permissions/index.ts`.
  Uma rota exige **todas** as permissões listadas; o perfil `admin` tem `*`, que concede todas.
- As permissões de um usuário são a união das permissões dos seus perfis.
- Os perfis de sistema `admin` (`*`) e `default` (sem permissões) são definidos no código
  (`profiles/helpers/constants.ts`) e não podem ser alterados pela API.

### Scripts de controle de acesso

| Script | O que faz |
|---|---|
| `npm run access:sync-profiles` | Cria ou atualiza os perfis de sistema conforme o código. Falha se um perfil comum usar a key `admin` ou `default`. |
| `npm run access:migrate-users` | Dá o perfil `default` aos usuários que não têm o campo `profiles` (criados antes dos perfis existirem). |
| `npm run access:grant-admin -- <email>` | Dá o perfil `admin` ao usuário com esse e-mail (que precisa estar cadastrado). |

Os três podem ser executados mais de uma vez sem efeito colateral. Em desenvolvimento, sem build, use o
prefixo `dev:` (ex.: `npm run dev:access:sync-profiles`).

**Ao iniciar**, a API confere (só leitura) se os perfis de sistema existem e batem com o código. Se não
baterem, ela não sobe e indica que é preciso rodar `access:sync-profiles`. Por isso, no deploy, rode o
sync antes de iniciar a API sempre que as definições mudarem.

**Primeira instalação:**

    npm run access:sync-profiles
    npm run access:migrate-users        # só se já houver usuários antigos
    npm start
    # cadastre o usuário que será admin e então:
    npm run access:grant-admin -- admin@empresa.com

O `grant-admin` roda em outro processo, então a API em execução só enxerga a nova permissão quando o cache
de permissões daquele usuário expira (`PERMISSIONS_CACHE_TTL_MS`, 60s por padrão), ou na hora, se o
usuário ainda não tiver usado a API.

## Auditoria

As alterações em **usuários** e **perfis** são registradas na collection `audits`. Para auditar outra
collection, o repositório dela estende `MongoAuditedRepository` em vez de `MongoRepository`; os demais
(como as sessões) não geram auditoria.

- **Cada registro** traz `entity`, `operation`, `registry` (id do documento), `modifiedBy`, `auditedAt` e,
  em `changes`, só os campos alterados, com o valor anterior (`before`) e o novo (`after`). Uma escrita que
  não muda nada não gera registro.
- **Operações:** `INSERT`, `UPDATE`, `LOGICAL_DELETE`, `LOGICAL_RESTORE`, `HARD_DELETE`, e as em lote
  `INSERT_MANY` (lista de ids em `registries`) e `UPDATE_MANY` (o filtro em `filter`, a quantidade em
  `affected` e os novos valores).
- **Autor (`modifiedBy`):** o id do usuário logado; `anonymous` em rotas sem login (como o sign-up);
  `system:<script>` nos scripts (ex.: `system:access:grant-admin`); `system` sem contexto (ex.: consumers).
- **Campos sensíveis** declarados no repositório (`sensitiveFields`, hoje o `password` do usuário) aparecem
  como `[REDACTED]`, sem o valor.
- **A escrita e a auditoria acontecem na mesma transação:** se a auditoria falhar, a escrita é desfeita.
  Por isso o MongoDB precisa ser um replica set, como já exigem as rotas transacionais.
- Ainda não há endpoint para consultar a auditoria nem prazo de retenção; os registros guardam dados
  pessoais antigos (nome, e-mail, endereço).

## Rodando o app via Docker

Para rodar o projeto via docker, basta executar dois comandos. Os comandos devem ser executados a partir da raiz do projeto, sendo o primeiro para buildar a imagem:

    docker build -t rest-api .

Na sequência basta executar o comando que vai levantar o container a partir da imagem criada:

    docker run -e PORT=3001 -e JWT_SECRET=secret -e MONGO_DB_HOST=127.0.0.1:27017 -e MONGO_DB=users-api -d -p 3001:3001 rest-api
