# AcadEvent

API RESTful para gerenciamento de eventos acadêmicos.

## Sobre o projeto

O AcadEvent é um projeto desenvolvido para a disciplina de
Desenvolvimento Web II, com o objetivo de centralizar e
automatizar o gerenciamento de eventos acadêmicos.

## Funcionalidades previstas

- Cadastro e autenticação de usuários;
- Gerenciamento de eventos acadêmicos;
- Inscrição de participantes;
- Controle de vagas;
- Listagem de participantes;
- Registro de presença;
- Registro e validação de certificados;
- Upload de imagens dos eventos.

## Tecnologias previstas

- Node.js
- Express
- PostgreSQL
- Neon
- Prisma ORM
- Zod
- JWT
- bcrypt
- Vitest
- Supertest
- Multer
- Uploadcare
- Swagger/OpenAPI
- ESLint
- Prettier
- GitHub Actions
- Vercel

## Status do projeto

Em desenvolvimento.

## Execução local

### Pré-requisitos

- Node.js 24 LTS
- NPM
- Git

### Instalação

Clone o repositório e instale as dependências:

```bash
npm install
```

Crie um arquivo `.env` com base no arquivo `.env.example`.

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

A API estará disponível em:

http://localhost:3000/api/v1

### Testes automatizados

```bash
npm test
```

Os testes são desenvolvidos utilizando Vitest e Supertest.

### Qualidade de código

O projeto utiliza ESLint para análise estática e Prettier
para padronização da formatação.

```bash
npm run lint
npm run format
```

## Endpoints disponíveis

| Método | Endpoint       | Descrição                    |
| ------ | -------------- | ---------------------------- |
| GET    | /api/v1        | Informações da API           |
| GET    | /api/v1/health | Verificação de funcionamento |

## Arquitetura inicial

A aplicação separa a configuração do Express da
inicialização do servidor, facilitando a realização
de testes automatizados e a evolução do sistema.

## Banco de dados

O AcadEvent utiliza PostgreSQL, hospedado na plataforma Neon,
com Prisma ORM para modelagem, migrações e acesso aos dados.

### Entidades

- User: usuários e perfis de acesso.
- Event: eventos acadêmicos.
- Registration: inscrições e registro de presença.
- Certificate: registro e validação de certificados.

### Relacionamentos

- User e Event: 1:N.
- User e Registration: 1:N.
- Event e Registration: 1:N.
- Registration e Certificate: 1:0..1.

### Configuração

Configure DATABASE_URL e DIRECT_URL no arquivo .env,
utilizando as credenciais do banco de dados PostgreSQL.

Para gerar o Prisma Client:

```bash
npm run db:generate
```

Para aplicar as migrações existentes:

```bash
npm run db:deploy
```

Para verificar a conexão com o banco:

```bash
npm run db:check
```

Para visualizar as tabelas:

```bash
npm run db:studio
```

As migrações são versionadas no repositório para garantir
a consistência da estrutura do banco de dados.

## Arquitetura em camadas

O AcadEvent utiliza uma arquitetura monolítica em camadas,
com separação de responsabilidades entre os componentes.

- Routes: definição dos endpoints.
- Controllers: recebimento das requisições e respostas HTTP.
- Services: processamento e regras de negócio.
- Repositories: acesso ao banco de dados.
- Middlewares: validação, segurança e processamento intermediário.
- Schemas: definição dos formatos de dados aceitos.
- Errors: tratamento padronizado de erros.
- Config: configurações e conexões externas.

As camadas de persistência e os schemas específicos serão
utilizados nos módulos funcionais do sistema.

## Validação de dados

A aplicação utiliza Zod para validar os dados recebidos
nas requisições HTTP.

O middleware de validação permite verificar o corpo da
requisição, parâmetros de rota e parâmetros de consulta.

Os dados inválidos recebem uma resposta HTTP 400 com
a descrição dos respectivos problemas.

## Tratamento de erros

O sistema possui uma classe personalizada AppError e
um middleware centralizado de tratamento de erros.

A implementação contempla:

- Erros de validação.
- Rotas inexistentes.
- Erros personalizados.
- Conflitos e restrições do banco de dados.
- JSON inválido.
- Erros internos inesperados.

Informações internas e sensíveis não são retornadas
nas respostas da API.

## Autenticação e segurança

O AcadEvent utiliza JWT para autenticação das requisições
e bcrypt para proteção das senhas armazenadas no banco.

O sistema implementa controle de acesso baseado em
perfis (RBAC), com três níveis de acesso:

- PARTICIPANT: participante.
- ORGANIZER: organizador de eventos.
- ADMIN: administrador do sistema.

Os cadastros públicos recebem automaticamente o perfil
PARTICIPANT. A alteração de permissões é restrita aos
administradores.

### Medidas de segurança

- Hash de senhas com bcrypt.
- Autenticação com tokens JWT.
- Validação de dados com Zod.
- Controle de acesso por perfil.
- Proteção dos cabeçalhos HTTP com Helmet.
- Configuração de CORS.
- Limitação inicial de tentativas de autenticação.
- Proteção de credenciais por variáveis de ambiente.

### Criação do administrador

Configure ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD
no arquivo .env e execute:

npm run db:seed

### Endpoints de autenticação e usuários

| Método | Endpoint               | Descrição                 |
| ------ | ---------------------- | ------------------------- |
| POST   | /api/v1/auth/register  | Cadastro de participantes |
| POST   | /api/v1/auth/login     | Autenticação              |
| GET    | /api/v1/users/me       | Perfil autenticado        |
| GET    | /api/v1/users          | Listagem administrativa   |
| PATCH  | /api/v1/users/:id/role | Alteração de perfil       |

As rotas protegidas exigem o envio do token JWT
no cabeçalho Authorization, utilizando o esquema Bearer.

Os testes de autenticação utilizam Vitest e Supertest,
com repositories simulados para preservar os dados
do ambiente real.

## Gerenciamento de eventos acadêmicos

O módulo de eventos permite cadastrar, consultar, atualizar
e excluir eventos acadêmicos.

A implementação utiliza arquitetura em camadas,
Prisma ORM, validação com Zod e controle de acesso
baseado em perfis.

### Funcionalidades

- Cadastro de eventos.
- Listagem pública de eventos.
- Consulta individual.
- Atualização e exclusão.
- Pesquisa por título.
- Paginação dos resultados.
- Filtros por situação temporal.
- Cálculo automático de vagas disponíveis.

### Regras de negócio

- Apenas administradores e organizadores podem criar eventos.
- Organizadores podem gerenciar somente seus próprios eventos.
- Administradores podem gerenciar todos os eventos.
- Novos eventos devem possuir datas futuras.
- A data de término deve ser posterior à data de início.
- A capacidade deve ser positiva.
- A capacidade não pode ser reduzida abaixo do número de inscritos.
- Eventos iniciados não podem ser atualizados.
- Eventos com histórico de inscrições não podem ser excluídos.

### Endpoints

| Método | Endpoint           | Descrição        |
| ------ | ------------------ | ---------------- |
| POST   | /api/v1/events     | Criar evento     |
| GET    | /api/v1/events     | Listar eventos   |
| GET    | /api/v1/events/:id | Consultar evento |
| PUT    | /api/v1/events/:id | Atualizar evento |
| DELETE | /api/v1/events/:id | Excluir evento   |

### Parâmetros de consulta

- page: página atual.
- limit: quantidade de registros por página.
- search: pesquisa por título.
- status: upcoming, ongoing ou finished.

A quantidade de vagas disponíveis é calculada com base
na capacidade do evento e nas inscrições confirmadas.

O módulo possui testes automatizados utilizando Vitest
e Supertest para verificar as operações, permissões,
validações e regras de negócio.

## Inscrições e controle de vagas

O módulo de inscrições permite que usuários autenticados
participem dos eventos acadêmicos disponíveis.

### Funcionalidades

- Inscrição em eventos.
- Consulta das próprias inscrições.
- Cancelamento de inscrições.
- Reativação de inscrições canceladas.
- Controle automático de vagas.
- Prevenção de inscrições duplicadas.
- Listagem de participantes por evento.

### Regras de negócio

- Apenas usuários autenticados podem realizar inscrições.
- Um usuário não pode possuir inscrições duplicadas.
- As inscrições são encerradas no início do evento.
- O limite de vagas deve ser respeitado.
- O cancelamento libera automaticamente uma vaga.
- Inscrições canceladas podem ser reativadas.
- Usuários podem cancelar apenas suas próprias inscrições.
- A listagem de participantes é restrita ao organizador
  responsável e aos administradores.

### Controle de concorrência

As operações de inscrição utilizam transações com nível
de isolamento Serializable no PostgreSQL.

A aplicação realiza novas tentativas em caso de conflitos
transacionais, evitando que operações simultâneas
ultrapassem a capacidade do evento.

### Endpoints

| Método | Endpoint                        | Descrição                   |
| ------ | ------------------------------- | --------------------------- |
| POST   | /api/v1/events/:id/register     | Realizar inscrição          |
| GET    | /api/v1/registrations/me        | Consultar minhas inscrições |
| DELETE | /api/v1/registrations/:id       | Cancelar inscrição          |
| GET    | /api/v1/events/:id/participants | Listar participantes        |

### Teste de concorrência

Com a API em execução e um banco de desenvolvimento
configurado, execute:

npm run test:concurrency

O script cria um evento com uma vaga e realiza duas
inscrições simultâneas para verificar a consistência
das regras de negócio.

O script cria registros reais de teste e não deve ser
executado no banco de produção.

## Registro de presença e certificados

O AcadEvent permite registrar a presença dos participantes
e emitir registros eletrônicos de certificados.

### Funcionalidades

- Registro e atualização de presença.
- Emissão de registros de certificados.
- Geração de código único de validação.
- Consulta dos próprios certificados.
- Validação pública de certificados.

### Regras de negócio

- Apenas administradores e organizadores responsáveis
  podem registrar presença e emitir certificados.
- A inscrição deve estar confirmada.
- A presença somente pode ser registrada após o início
  do evento.
- A emissão somente pode ocorrer após o encerramento
  do evento.
- A presença deve estar confirmada.
- Cada inscrição pode gerar apenas um certificado.
- A presença não pode ser removida após a certificação.

### Endpoints

| Método | Endpoint                              | Descrição                   |
| ------ | ------------------------------------- | --------------------------- |
| PATCH  | /api/v1/registrations/:id/attendance  | Registrar presença          |
| POST   | /api/v1/registrations/:id/certificate | Emitir certificado          |
| GET    | /api/v1/certificates/me               | Consultar meus certificados |
| GET    | /api/v1/certificates/validate/:code   | Validar certificado         |

A validação pública permite verificar o registro de
certificação utilizando um código único, sem necessidade
de autenticação.

O escopo atual contempla o registro eletrônico da emissão.
A geração de certificados em PDF é considerada uma
possibilidade de evolução futura.

O módulo possui testes automatizados com Vitest e Supertest
para verificar as permissões, validações e regras de negócio.

## Upload de arquivos

O AcadEvent permite adicionar imagens de divulgação
aos eventos acadêmicos.

### Tecnologias utilizadas

- Multer: recebimento de arquivos multipart/form-data.
- File-type: identificação do formato binário.
- Uploadcare: armazenamento externo de imagens.
- Prisma ORM: persistência da URL no PostgreSQL.

### Funcionalidades

- Upload de imagens.
- Substituição de imagens existentes.
- Remoção da associação entre imagem e evento.
- Validação de formato e tamanho.
- Controle de permissões.

### Restrições

- Formatos aceitos: JPEG, PNG e WebP.
- Tamanho máximo: 3 MB.
- Apenas administradores e organizadores responsáveis
  podem gerenciar imagens dos eventos.
- As credenciais são armazenadas em variáveis de ambiente.

### Configuração

Configure as seguintes variáveis no arquivo .env:

- UPLOADCARE_PUBLIC_KEY
- UPLOADCARE_SECRET_KEY
- UPLOADCARE_CDN_BASE

### Endpoints

| Método | Endpoint                 | Descrição                   |
| ------ | ------------------------ | --------------------------- |
| POST   | /api/v1/events/:id/image | Enviar ou substituir imagem |
| DELETE | /api/v1/events/:id/image | Remover imagem do evento    |

O upload deve utilizar multipart/form-data,
com o arquivo enviado no campo image.

Os arquivos são armazenados externamente, evitando
a dependência de armazenamento local do servidor.

A remoção e a substituição atualizam a associação
no banco de dados. A exclusão física de arquivos
antigos do Uploadcare é uma melhoria futura.

Os testes automatizados utilizam mocks da integração
externa para evitar consumo desnecessário do serviço
de armazenamento.

## Qualidade, testes e segurança

O AcadEvent utiliza Vitest, Supertest e cobertura V8
para verificar o comportamento da aplicação.

### Resultados da revisão técnica

- 99 testes automatizados aprovados.
- 8 arquivos de testes.
- 100% de aprovação dos testes.
- 81,48% de cobertura de instruções.
- 71,06% de cobertura de condições.
- 76,76% de cobertura de funções.
- 81,62% de cobertura de linhas.
- 92,17% de cobertura de linhas na camada de services.
- Nenhum erro de ESLint.
- Formatação validada pelo Prettier.
- Nenhuma vulnerabilidade conhecida identificada pelo npm audit.

### Comandos de verificação

| Comando                  | Finalidade                       |
| ------------------------ | -------------------------------- |
| npm test                 | Executar testes automatizados    |
| npm run test:coverage    | Gerar relatório de cobertura     |
| npm run test:concurrency | Verificar inscrições simultâneas |
| npm run lint             | Analisar qualidade do código     |
| npm run format:check     | Verificar formatação             |
| npm run db:check         | Verificar conexão com PostgreSQL |
| npm audit                | Auditar dependências             |
| npm audit --omit=dev     | Auditar dependências de produção |

### Atualização de segurança

Durante o desenvolvimento, foram identificadas
vulnerabilidades em dependências indiretas do Prisma 6.

O projeto foi atualizado para Prisma 7.10.1,
utilizando o adaptador @prisma/adapter-pg.

Também foi configurado um override temporário para
a dependência effect, utilizando a versão 3.22.1.

Após a atualização, os testes automatizados continuaram
passando e a contagem dos registros do banco foi preservada.

A auditoria final não identificou vulnerabilidades
conhecidas nas dependências do projeto.

O override deverá ser reavaliado em futuras
atualizações do Prisma.

### Limitações dos testes

Os testes automatizados utilizam mocks dos repositories
e dos serviços externos.

As verificações de integração real são realizadas
separadamente, utilizando PostgreSQL e Uploadcare.

# AcadEvent

![CI](https://github.com/leovaacode/acadevent/actions/workflows/ci.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)
![Express](https://img.shields.io/badge/Express-5-000000)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791)
![Prisma](https://img.shields.io/badge/Prisma-7.10.1-2D3748)

API REST para gerenciamento de eventos acadêmicos, desenvolvida
como projeto da disciplina de Web II.

## Sobre o projeto

O AcadEvent centraliza o gerenciamento de eventos acadêmicos,
permitindo que organizadores cadastrem eventos, controlem
inscrições, registrem presenças e emitam registros eletrônicos
de certificados.

O projeto aplica conceitos de desenvolvimento back-end,
arquitetura em camadas, banco de dados relacional, autenticação,
segurança, testes automatizados e integração contínua.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Controle de acesso baseado em perfis (RBAC).
- Gerenciamento de eventos acadêmicos.
- Pesquisa, filtros e paginação.
- Inscrições e cancelamentos.
- Controle de vagas e concorrência.
- Listagem de participantes.
- Registro de presença.
- Emissão e validação de certificados.
- Upload de imagens de divulgação.
- Documentação interativa com Swagger.

## Tecnologias

| Tecnologia         | Finalidade                |
| ------------------ | ------------------------- |
| JavaScript         | Linguagem de programação  |
| Node.js            | Ambiente de execução      |
| Express            | Framework HTTP            |
| PostgreSQL         | Banco de dados relacional |
| Neon               | Hospedagem do banco       |
| Prisma ORM         | Persistência e migrações  |
| Zod                | Validação de dados        |
| JWT                | Autenticação              |
| bcrypt             | Proteção de senhas        |
| Helmet             | Segurança HTTP            |
| CORS               | Controle de origens       |
| Express Rate Limit | Limitação de requisições  |
| Multer             | Recebimento de arquivos   |
| File-type          | Identificação de formatos |
| Uploadcare         | Armazenamento de imagens  |
| Vitest             | Testes automatizados      |
| Supertest          | Testes de endpoints       |
| ESLint             | Análise de código         |
| Prettier           | Padronização de código    |
| Swagger/OpenAPI    | Documentação da API       |
| GitHub Actions     | Integração contínua       |

## Arquitetura

A aplicação utiliza uma arquitetura monolítica em camadas.

```mermaid
flowchart TD
    A[Cliente / Swagger] --> B[Routes]
    B --> C[Middlewares]
    C --> D[Controllers]
    D --> E[Services]
    E --> F[Repositories]
    F --> G[Prisma ORM]
    G --> H[(PostgreSQL / Neon)]
    E --> I[Uploadcare]
```

### Responsabilidades

- Routes: definição dos endpoints.
- Middlewares: autenticação, autorização e validação.
- Controllers: comunicação HTTP.
- Services: regras de negócio.
- Repositories: acesso aos dados.
- Schemas: validação utilizando Zod.
- Config: integração com serviços externos.
- Errors: tratamento padronizado de erros.

## Modelagem do banco de dados

```mermaid
erDiagram
    USER ||--o{ EVENT : organiza
    USER ||--o{ REGISTRATION : realiza
    EVENT ||--o{ REGISTRATION : recebe
    REGISTRATION ||--o| CERTIFICATE : gera
```

| Entidade     | Responsabilidade            |
| ------------ | --------------------------- |
| User         | Usuários e perfis de acesso |
| Event        | Eventos acadêmicos          |
| Registration | Inscrições e presença       |
| Certificate  | Registro de certificados    |

O banco possui restrições de unicidade e integridade
referencial para preservar a consistência dos dados.

## Perfis de acesso

| Perfil      | Responsabilidade                      |
| ----------- | ------------------------------------- |
| PARTICIPANT | Inscrever-se e consultar certificados |
| ORGANIZER   | Gerenciar os próprios eventos         |
| ADMIN       | Administração geral do sistema        |

O cadastro público cria exclusivamente participantes.
Somente administradores podem alterar perfis de acesso.

## Instalação

### Pré-requisitos

- Node.js 24.
- NPM.
- Git.
- Banco PostgreSQL.
- Conta no Uploadcare.

### Clonar o repositório

```bash
git clone https://github.com/leovaacode/acadevent.git
cd acadevent
npm ci
```

### Configurar variáveis de ambiente

Copie o arquivo .env.example para .env e configure
as credenciais correspondentes.

| Variável              | Finalidade                    |
| --------------------- | ----------------------------- |
| PORT                  | Porta da aplicação            |
| NODE_ENV              | Ambiente de execução          |
| DATABASE_URL          | Conexão da aplicação          |
| DIRECT_URL            | Conexão direta para migrações |
| JWT_SECRET            | Chave de assinatura JWT       |
| JWT_EXPIRES_IN        | Validade do token             |
| BCRYPT_ROUNDS         | Custo do hash                 |
| CORS_ORIGIN           | Origens permitidas            |
| ADMIN_NAME            | Nome do administrador         |
| ADMIN_EMAIL           | E-mail do administrador       |
| ADMIN_PASSWORD        | Senha do administrador        |
| UPLOADCARE_PUBLIC_KEY | Chave pública do Uploadcare   |
| UPLOADCARE_SECRET_KEY | Chave secreta do Uploadcare   |
| UPLOADCARE_CDN_BASE   | Domínio CDN                   |

Nunca publique o arquivo .env.

### Preparar o banco de dados

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
npm run db:check
```

O projeto utiliza Prisma 7.10.1 com o adaptador
@prisma/adapter-pg.

### Executar a aplicação

```bash
npm run dev
```

API local: http://localhost:3000/api/v1

Documentação: http://localhost:3000/docs/

## Documentação da API

A documentação interativa utiliza Swagger UI e OpenAPI 3.0.3.

A especificação JSON está disponível em:

http://localhost:3000/docs/openapi.json

### Endpoints

| Método | Endpoint                              | Finalidade           |
| ------ | ------------------------------------- | -------------------- |
| GET    | /api/v1                               | Informações da API   |
| GET    | /api/v1/health                        | Status da API        |
| POST   | /api/v1/auth/register                 | Cadastro             |
| POST   | /api/v1/auth/login                    | Login                |
| GET    | /api/v1/users/me                      | Meu perfil           |
| GET    | /api/v1/users                         | Listar usuários      |
| PATCH  | /api/v1/users/:id/role                | Alterar perfil       |
| GET    | /api/v1/events                        | Listar eventos       |
| POST   | /api/v1/events                        | Criar evento         |
| GET    | /api/v1/events/:id                    | Consultar evento     |
| PUT    | /api/v1/events/:id                    | Atualizar evento     |
| DELETE | /api/v1/events/:id                    | Excluir evento       |
| POST   | /api/v1/events/:id/register           | Realizar inscrição   |
| GET    | /api/v1/events/:id/participants       | Listar participantes |
| GET    | /api/v1/registrations/me              | Minhas inscrições    |
| DELETE | /api/v1/registrations/:id             | Cancelar inscrição   |
| PATCH  | /api/v1/registrations/:id/attendance  | Registrar presença   |
| POST   | /api/v1/registrations/:id/certificate | Emitir certificado   |
| GET    | /api/v1/certificates/me               | Meus certificados    |
| GET    | /api/v1/certificates/validate/:code   | Validar certificado  |
| POST   | /api/v1/events/:id/image              | Enviar imagem        |
| DELETE | /api/v1/events/:id/image              | Remover imagem       |

### Autenticação

As rotas protegidas utilizam o cabeçalho:

```http
Authorization: Bearer TOKEN_JWT
```

No Swagger, utilize o endpoint de login e informe
o token retornado através do botão Authorize.

## Regras de negócio

- Organizadores gerenciam somente os próprios eventos.
- Eventos devem possuir datas e capacidade válidas.
- Inscrições duplicadas não são permitidas.
- Inscrições são encerradas no início do evento.
- O limite de vagas deve ser respeitado.
- Cancelamentos liberam vagas automaticamente.
- Inscrições canceladas podem ser reativadas.
- Eventos com histórico de inscrições não podem ser excluídos.
- A emissão de certificados exige presença confirmada
  e evento encerrado.
- Cada inscrição pode gerar apenas um certificado.

### Controle de concorrência

As operações críticas utilizam transações Serializable
no PostgreSQL, com novas tentativas em caso de conflitos.

Essa abordagem preserva a consistência durante
inscrições simultâneas.

### Upload de imagens

As imagens são recebidas pelo Multer, verificadas
pelo conteúdo binário e armazenadas no Uploadcare.

Formatos permitidos: JPEG, PNG e WebP.

Tamanho máximo: 3 MB.

## Testes automatizados

```bash
npm test
npm run test:coverage
```

Os testes utilizam Vitest e Supertest, com mocks dos
repositories e das integrações externas.

### Resultados da revisão técnica

Na revisão anterior à inclusão do Swagger, foram obtidos:

- 99 testes automatizados aprovados.
- 81,62% de cobertura global de linhas.
- 92,17% de cobertura de linhas nos services.
- Nenhum erro de ESLint.
- Nenhuma vulnerabilidade conhecida identificada pelo npm audit.

### Teste de concorrência

Com a API em execução e um banco de desenvolvimento:

```bash
npm run test:concurrency
```

O script cria um evento com uma vaga e realiza duas
inscrições simultâneas.

Não execute esse script no banco de produção.

## Segurança

- Proteção de senhas com bcrypt.
- Autenticação JWT.
- Controle de acesso por perfis.
- Validação de dados com Zod.
- Cabeçalhos de segurança com Helmet.
- Limitação de tentativas de autenticação.
- Credenciais protegidas por variáveis de ambiente.
- Validação de arquivos.
- Respostas de erro padronizadas.
- Auditoria de dependências.

O Prisma foi atualizado para a versão 7.10.1 durante
a revisão de segurança.

Um override temporário mantém a dependência effect
na versão 3.22.1, devendo ser reavaliado em futuras
atualizações.

## Integração contínua

O GitHub Actions executa automaticamente:

- Instalação reproduzível com npm ci.
- Geração e validação do Prisma Client.
- Verificação de formatação.
- Análise com ESLint.
- Testes automatizados e cobertura.
- Auditoria de segurança.

O workflow é executado em pushes e Pull Requests
direcionados à branch main.

## Comandos disponíveis

| Comando                  | Finalidade            |
| ------------------------ | --------------------- |
| npm start                | Iniciar servidor      |
| npm run dev              | Desenvolvimento       |
| npm test                 | Executar testes       |
| npm run test:coverage    | Cobertura             |
| npm run test:concurrency | Teste de concorrência |
| npm run lint             | Analisar código       |
| npm run format           | Formatar código       |
| npm run format:check     | Verificar formatação  |
| npm run db:generate      | Gerar Prisma Client   |
| npm run db:deploy        | Aplicar migrações     |
| npm run db:studio        | Visualizar banco      |
| npm run db:seed          | Criar administrador   |
| npm run db:check         | Verificar conexão     |

## Limitações e melhorias futuras

- Geração de certificados em PDF.
- Exclusão automática de imagens antigas no Uploadcare.
- Ampliação dos testes de integração com serviços reais.
- Armazenamento compartilhado dos limites de requisições.
- Evolução para uma interface front-end dedicada.

## Deploy

A publicação da aplicação será realizada na Vercel.

O endereço público será informado após a conclusão
da configuração de produção.

## Desenvolvimento

O projeto utiliza Git, GitHub, Conventional Commits
e Pull Requests para organização do desenvolvimento.

## Equipe

Projeto acadêmico desenvolvido para a disciplina de Web II.

Leonardo Viana, Rharume Neres, Emilly Tainá e Gioavana Cardoso
