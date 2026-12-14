# AcadEvent

Sistema web full-stack para gerenciamento de eventos acadêmicos, desenvolvido como projeto da disciplina de Desenvolvimento Web II.

[![CI](https://github.com/leovaacode/AcadEvent/actions/workflows/ci.yml/badge.svg)](https://github.com/leovaacode/AcadEvent/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)
![React](https://img.shields.io/badge/React-Frontend-149ECA)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791)
![Prisma](https://img.shields.io/badge/Prisma-7.10.1-2D3748)

## Acesso à aplicação

| Recurso                 | Endereço                                             |
| ----------------------- | ---------------------------------------------------- |
| Aplicação web           | [AcadEvent](https://acadevent-frontend.vercel.app/)  |
| API REST                | [API v1](https://acadeventweb2.vercel.app/api/v1)    |
| Documentação interativa | [Swagger UI](https://acadeventweb2.vercel.app/docs/) |
| Código-fonte            | [GitHub](https://github.com/leovaacode/AcadEvent)    |

**Status:** aplicação publicada, com os três perfis de acesso implementados e fluxos principais validados manualmente em produção. O AcadEvent é um projeto acadêmico, não um sistema institucional oficial.

## 1. Sobre o projeto

O gerenciamento de eventos acadêmicos envolve divulgação, inscrições, controle de vagas, registro de presença e certificação. Quando essas atividades são realizadas de forma dispersa, torna-se mais difícil acompanhar as informações e preservar sua consistência.

O AcadEvent centraliza essas operações em uma aplicação web que reúne catálogo público, área do participante, painel do organizador e painel administrativo. O projeto aplica conceitos de desenvolvimento full-stack, arquitetura em camadas, persistência relacional, autenticação, autorização, validação, testes automatizados e integração contínua.

## 2. Funcionalidades

| Perfil                       | Funcionalidades                                                                                                                                      |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitante                    | Catálogo público, pesquisa, filtros, detalhes de eventos, cadastro, login e validação pública de certificados.                                       |
| Participante (`PARTICIPANT`) | Dashboard pessoal, inscrição e cancelamento, consulta das próprias inscrições e certificados, perfil.                                                |
| Organizador (`ORGANIZER`)    | Dashboard, criação, edição e exclusão dos próprios eventos, upload de imagens, listagem e filtros de inscrições, presença e emissão de certificados. |
| Administrador (`ADMIN`)      | Indicadores globais, distribuição de usuários por perfil, pesquisa e gerenciamento de permissões, gerenciamento de todos os eventos e participantes. |

O cadastro público cria exclusivamente participantes. A alteração de permissões é restrita aos administradores, que não podem alterar o próprio perfil.

## 3. Tecnologias

| Camada                       | Tecnologias                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Front-end                    | React, Vite, Tailwind CSS, React Router, Axios, TanStack Query, React Hook Form, Zod, Lucide React, Motion e Sonner |
| Back-end                     | JavaScript, Node.js 24, Express, Zod                                                                                |
| Banco de dados               | PostgreSQL, Neon, Prisma ORM 7.10.1, @prisma/adapter-pg                                                             |
| Autenticação e segurança     | JWT, bcrypt, Helmet, CORS, Express Rate Limit                                                                       |
| Upload                       | Multer, File-type, Uploadcare                                                                                       |
| Testes e qualidade           | Vitest, Supertest, cobertura V8, ESLint, Prettier                                                                   |
| Documentação                 | Swagger UI, OpenAPI 3.0.3, Markdown                                                                                 |
| Infraestrutura e colaboração | Vercel, Git, GitHub, GitHub Actions                                                                                 |

## 4. Arquitetura do sistema

O projeto mantém front-end e back-end no mesmo repositório, com dependências e processos de build separados. O back-end é uma aplicação monolítica em camadas, responsável pelas regras de negócio e pelo acesso aos dados.

```mermaid
flowchart TD
    A[Navegador] --> B[React / Vite]
    B -->|HTTPS / REST| C[Express / Routes]
    S[Swagger UI] --> C
    C --> D[Middlewares]
    D --> E[Controllers]
    E --> F[Services]
    F --> G[Repositories]
    G --> H[Prisma ORM]
    H --> I[(PostgreSQL / Neon)]
    F --> J[Uploadcare]
```

| Camada       | Responsabilidade                                                    |
| ------------ | ------------------------------------------------------------------- |
| Routes       | Definição dos endpoints e associação aos middlewares e controllers. |
| Controllers  | Recebimento de requisições e envio das respostas HTTP.              |
| Services     | Regras de negócio, permissões e operações transacionais.            |
| Repositories | Consultas e persistência por meio do Prisma.                        |
| Middlewares  | Autenticação, autorização, validação e tratamento de erros.         |
| Schemas      | Contratos de entrada validados com Zod.                             |
| Config       | Configuração de serviços e conexões externas.                       |
| Errors       | Erros de aplicação padronizados.                                    |

No front-end, páginas e layouts organizam a navegação; componentes reutilizáveis compõem a interface; services encapsulam as requisições HTTP; hooks coordenam consultas e mutações; o contexto de autenticação mantém a sessão; rotas protegidas controlam o acesso visual por perfil. A autorização efetiva permanece no servidor.

### Estrutura de diretórios (resumida)

```text
AcadEvent/
├── prisma/                 # Modelagem e migrações
├── src/                    # Back-end
│   ├── config/
│   ├── controllers/
│   ├── errors/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── schemas/
│   └── services/
├── tests/                  # Testes automatizados do back-end
├── frontend/               # Aplicação React
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── vercel.json
├── .github/workflows/      # Integração contínua
└── README.md
```

## 5. Modelagem do banco de dados

```mermaid
erDiagram
    USER ||--o{ EVENT : organiza
    USER ||--o{ REGISTRATION : realiza
    EVENT ||--o{ REGISTRATION : recebe
    REGISTRATION ||--o| CERTIFICATE : gera
    USER {
        uuid id PK
        string name
        string email UK
        string passwordHash
        string role
    }
    EVENT {
        uuid id PK
        string title
        string description
        string location
        datetime startDate
        datetime endDate
        int capacity
        int workload
        string imageUrl
        uuid organizerId FK
    }
    REGISTRATION {
        uuid id PK
        uuid userId FK
        uuid eventId FK
        string status
        boolean attended
    }
    CERTIFICATE {
        uuid id PK
        uuid registrationId FK,UK
        uuid code UK
        datetime issuedAt
    }
```

O diagrama apresenta os campos principais, omitindo alguns campos de auditoria para facilitar a leitura. O schema Prisma é a referência completa da modelagem.

| Entidade     | Responsabilidade                                                  |
| ------------ | ----------------------------------------------------------------- |
| User         | Usuários, credenciais protegidas e perfis de acesso.              |
| Event        | Informações, capacidade, carga horária e responsável pelo evento. |
| Registration | Associação entre usuário e evento, situação e presença.           |
| Certificate  | Registro eletrônico da certificação e código único de validação.  |

A relação entre usuários e eventos frequentados é representada por Registration. A combinação de usuário e evento é única; cada inscrição pode gerar no máximo um certificado. As migrações são versionadas no repositório.

## 6. Documentação da API

Prefixo: `/api/v1`. A documentação interativa está disponível no [Swagger UI](https://acadeventweb2.vercel.app/docs/).

| Método | Rota relativa ao prefixo         | Finalidade                   | Acesso              |
| ------ | -------------------------------- | ---------------------------- | ------------------- |
| GET    | `/`                              | Informações da API           | Público             |
| GET    | `/health`                        | Verificação de funcionamento | Público             |
| POST   | `/auth/register`                 | Cadastro                     | Público             |
| POST   | `/auth/login`                    | Login                        | Público             |
| GET    | `/users/me`                      | Perfil autenticado           | Autenticado         |
| GET    | `/users`                         | Listar usuários              | Admin               |
| PATCH  | `/users/:id/role`                | Alterar perfil               | Admin               |
| GET    | `/events`                        | Listar eventos               | Público             |
| GET    | `/events/:id`                    | Detalhes do evento           | Público             |
| POST   | `/events`                        | Criar evento                 | Organizador / Admin |
| PUT    | `/events/:id`                    | Atualizar evento             | Responsável / Admin |
| DELETE | `/events/:id`                    | Excluir evento               | Responsável / Admin |
| POST   | `/events/:id/register`           | Inscrever-se                 | Participante        |
| GET    | `/events/:id/participants`       | Listar inscrições do evento  | Responsável / Admin |
| GET    | `/registrations/me`              | Minhas inscrições            | Usuário autorizado  |
| DELETE | `/registrations/:id`             | Cancelar inscrição própria   | Titular autorizado  |
| PATCH  | `/registrations/:id/attendance`  | Atualizar presença           | Responsável / Admin |
| POST   | `/registrations/:id/certificate` | Emitir certificado           | Responsável / Admin |
| GET    | `/certificates/me`               | Meus certificados            | Usuário autorizado  |
| GET    | `/certificates/validate/:code`   | Validar certificado          | Público             |
| POST   | `/events/:id/image`              | Enviar ou substituir imagem  | Responsável / Admin |
| DELETE | `/events/:id/image`              | Remover associação da imagem | Responsável / Admin |

**Responsável** significa o organizador proprietário do evento. As permissões específicas são aplicadas pelas rotas e serviços do servidor.

### Autenticação

As rotas protegidas utilizam o cabeçalho:

```http
Authorization: Bearer TOKEN_JWT
```

No Swagger, execute o login e informe o token retornado no botão Authorize. Não compartilhe tokens reais.

### Pesquisa e paginação de eventos

- `page`: página atual.
- `limit`: registros por página.
- `search`: pesquisa por título.
- `status`: `upcoming`, `ongoing` ou `finished`.

### Contrato da listagem de participantes

A revisão do back-end inclui inscrições confirmadas e canceladas, com `status`, `attended`, `createdAt`, `user` e `certificate`. O certificado é `null` quando inexistente; quando emitido, contém `id`, `code` e `issuedAt`. Apenas inscrições confirmadas ocupam vagas. A sincronização da especificação Swagger com esse contrato revisado permanece a conferir.

## 7. Regras de negócio

### Eventos e inscrições

- Organizadores gerenciam somente seus eventos; administradores possuem acesso global.
- Novos eventos devem possuir datas futuras, término posterior ao início e capacidade positiva.
- Eventos iniciados não podem ser atualizados.
- A capacidade não pode ser reduzida abaixo do número de inscrições confirmadas.
- Eventos com histórico de inscrições não podem ser excluídos.
- Não são permitidas inscrições duplicadas nem inscrições após o início do evento.
- Cancelamentos liberam vagas; inscrições canceladas podem ser reativadas enquanto elegíveis.
- O cancelamento é restrito ao titular e não pode ocorrer após o início do evento ou com presença/certificação registrada.

### Concorrência

As operações críticas de inscrição utilizam transações Serializable no PostgreSQL, com novas tentativas em caso de conflitos transacionais. Essa estratégia busca preservar o limite de vagas mesmo diante de requisições simultâneas.

### Presença e certificação

- A inscrição deve estar confirmada para registrar presença.
- A presença somente pode ser registrada após o início do evento.
- A emissão exige evento encerrado e presença confirmada.
- Cada inscrição gera no máximo um certificado.
- A presença não pode ser removida após a certificação.
- A validação pública utiliza um código único, sem necessidade de autenticação.

O escopo implementado é o registro eletrônico da certificação. A geração de certificados em PDF não faz parte da versão atual.

### Upload de imagens

As imagens são recebidas por Multer via `multipart/form-data`, no campo `image`. O conteúdo binário é verificado com File-type. São aceitos JPEG, PNG e WebP de até 3 MiB. O Uploadcare armazena os arquivos e o PostgreSQL mantém a URL associada ao evento. A substituição e remoção alteram a associação; a exclusão física automática de arquivos antigos é uma melhoria futura.

## 8. Instalação e execução local

### Pré-requisitos

- Node.js 24, npm e Git.
- Banco PostgreSQL de desenvolvimento (local ou Neon).
- Conta Uploadcare para testar uploads reais.

```bash
git clone https://github.com/leovaacode/AcadEvent.git
cd AcadEvent
npm ci
```

Crie `.env` na raiz a partir de `.env.example` e preencha as credenciais do ambiente de desenvolvimento.

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
npm run db:check
npm run dev
```

A API local fica em `http://localhost:3000/api/v1` e o Swagger em `http://localhost:3000/docs/`, considerando a porta padrão.

Em outro terminal:

```bash
cd frontend
npm ci
npm run dev
```

A interface local utiliza `http://localhost:5173`. Durante o desenvolvimento do projeto, o proxy do Vite foi configurado para a API publicada. Para testar alterações no back-end local sem utilizar dados de produção, ajuste o `target` do proxy `/api` em `frontend/vite.config.js` para `http://localhost:3000`. Mantenha o caminho relativo `/api/v1` no cliente e reinicie o Vite após alterar a configuração.

### Variáveis de ambiente do back-end

| Variável                | Finalidade                          |
| ----------------------- | ----------------------------------- |
| `PORT`                  | Porta HTTP local                    |
| `NODE_ENV`              | Ambiente de execução                |
| `DATABASE_URL`          | Conexão da aplicação com PostgreSQL |
| `DIRECT_URL`            | Conexão direta para migrações       |
| `JWT_SECRET`            | Segredo de assinatura dos tokens    |
| `JWT_EXPIRES_IN`        | Validade dos tokens                 |
| `BCRYPT_ROUNDS`         | Custo do hash de senha              |
| `CORS_ORIGIN`           | Origens permitidas                  |
| `ADMIN_NAME`            | Nome do administrador inicial       |
| `ADMIN_EMAIL`           | E-mail do administrador inicial     |
| `ADMIN_PASSWORD`        | Senha do administrador inicial      |
| `UPLOADCARE_PUBLIC_KEY` | Chave pública do Uploadcare         |
| `UPLOADCARE_SECRET_KEY` | Chave secreta do Uploadcare         |
| `UPLOADCARE_CDN_BASE`   | Domínio CDN do armazenamento        |

O front-end aceita `VITE_API_URL` como configuração opcional. No deploy atual, utiliza o caminho relativo `/api/v1` e rewrites da Vercel. Variáveis `VITE_*` são públicas no bundle: nunca coloque senhas, tokens secretos ou credenciais de banco nelas.

Nunca versione `.env`, credenciais ou tokens. Utilize um banco isolado para desenvolvimento, migrações de teste e seed.

## 9. Testes e qualidade

### Última execução local registrada

| Indicador                                          |                                 Resultado |
| -------------------------------------------------- | ----------------------------------------: |
| Testes automatizados do back-end                   |                         105/105 aprovados |
| Arquivos de testes                                 |                                       9/9 |
| ESLint do back-end                                 |                                  Aprovado |
| Prettier do back-end                               |                                  Aprovado |
| Build e ESLint do front-end                        |                                 Aprovados |
| Checklist manual dos fluxos principais em produção | 20 verificações reportadas como aprovadas |

Os testes utilizam Vitest e Supertest, com mocks de repositories e integrações externas. Os testes automatizados não equivalem a testes completos com serviços reais. O ciclo completo de emissão e validação de certificado em produção ainda necessita de evidência específica.

### Cobertura histórica

Na revisão anterior, antes da ampliação da suíte, foram registrados 81,48% de cobertura de instruções, 71,06% de condições, 76,76% de funções, 81,62% de linhas e 92,17% de linhas na camada de services. Esses números são históricos; não representam uma nova medição da suíte de 105 testes.

### Comandos do back-end

```bash
npm test
npm run test:coverage
npm run lint
npm run format:check
npm audit --omit=dev
```

Outros comandos disponíveis: `npm start`, `npm run dev`, `npm run format`, `npm run db:generate`, `npm run db:deploy`, `npm run db:studio`, `npm run db:seed` e `npm run db:check`.

### Teste de concorrência

Com a API em execução e um banco de desenvolvimento isolado:

```bash
npm run test:concurrency
```

O script cria um evento de uma vaga e realiza duas inscrições simultâneas. Não execute esse teste contra o banco de produção.

### Comandos do front-end

```bash
cd frontend
npm run lint
npm run build
npm audit --omit=dev
```

## 10. Segurança

O sistema utiliza hash bcrypt, autenticação JWT, RBAC, verificação de propriedade de recursos, validação Zod, cabeçalhos Helmet, CORS, limitação de tentativas de autenticação e validação binária de arquivos. O tratamento centralizado de erros utiliza AppError, evitando expor detalhes internos em respostas HTTP.

Durante o desenvolvimento, vulnerabilidades em dependências indiretas motivaram a atualização para Prisma 7.10.1 e o adaptador @prisma/adapter-pg. O README anterior registrava um override temporário de `effect` para 3.22.1, cuja necessidade deve ser reavaliada em futuras atualizações. Uma auditoria anterior não identificou vulnerabilidades conhecidas; a auditoria final após as alterações recentes precisa ser confirmada.

## 11. Otimização do front-end

Foram aplicados lazy loading com React.lazy e Suspense, divisão de código por página e seleção do subconjunto latino das fontes Inter e Manrope.

| Arquivo                     |     Antes |    Depois | Redução |
| --------------------------- | --------: | --------: | ------: |
| JavaScript principal        | 720,37 kB | 401,47 kB |   44,3% |
| JavaScript principal (gzip) | 223,57 kB | 128,13 kB |   42,7% |
| CSS                         |  74,89 kB |  40,55 kB |   45,9% |
| CSS (gzip)                  |  23,66 kB |   7,87 kB |   66,7% |

Os valores foram obtidos dos builds locais do Vite. A redução do arquivo principal não equivale à redução do tráfego total de todas as páginas, pois parte do código passou a ser carregada sob demanda. O build otimizado deixou de apresentar o alerta de chunks acima de 500 kB.

## 12. Infraestrutura e deploy

```mermaid
flowchart LR
    U[Usuário] --> FE[Vercel / Front-end React]
    FE -->|Rewrites / API| BE[Vercel / Back-end Express]
    BE --> DB[(Neon / PostgreSQL)]
    BE --> UC[Uploadcare]
    GH[GitHub / main] -.-> FE
    GH -.-> BE
```

| Projeto   | Diretório  | Endereço                               |
| --------- | ---------- | -------------------------------------- |
| Front-end | `frontend` | https://acadevent-frontend.vercel.app/ |
| Back-end  | raiz       | https://acadeventweb2.vercel.app/      |

O front-end utiliza `npm ci`, `npm run build` e saída `dist`. O arquivo `frontend/vercel.json` encaminha `/api/:path*` ao back-end e permite o acesso direto às rotas da SPA. As credenciais do banco, JWT e Uploadcare permanecem na configuração do back-end.

## 13. Integração contínua e relato de implementação

O desenvolvimento foi organizado com Git, branches temáticas, Conventional Commits e Pull Requests. O GitHub Actions automatiza verificações do back-end, incluindo instalação reproduzível, Prisma, formatação, ESLint, testes, cobertura e auditoria, e verificações do front-end, incluindo lint, build e auditoria.

A implementação evoluiu incrementalmente:

1. Estrutura inicial da API, arquitetura em camadas e modelagem relacional.
2. Autenticação, autorização, CRUD de eventos e regras de inscrições.
3. Controle de presença, certificados e integração com Uploadcare.
4. Testes, documentação OpenAPI, segurança, integração contínua e publicação da API.
5. Interface React, catálogo público e autenticação integrada.
6. Painéis de participante, organizador e administrador.
7. Revisão da persistência de certificados, otimização do bundle e publicação do front-end.
8. Validação manual dos principais fluxos em produção e consolidação da documentação.

O histórico de commits e [Pull Requests](https://github.com/leovaacode/AcadEvent/pulls?q=is%3Apr) documenta a evolução do projeto. A atribuição individual de contribuições deve corresponder aos registros reais de autoria e revisão; não foram atribuídas tarefas específicas sem confirmação.

## 14. Limitações e melhorias futuras

- Geração e download de certificados em PDF.
- Exclusão física automática de imagens antigas no Uploadcare.
- Ampliação dos testes de integração com PostgreSQL, Uploadcare e front-end.
- Armazenamento compartilhado dos limites de requisições.
- Conferência da atualização do Swagger, auditoria final e evidência do ciclo completo de certificação em produção.

## 15. Equipe

Projeto acadêmico desenvolvido para a disciplina de Desenvolvimento Web II.

- Leonardo Viana
- Rharume Neres
- Emilly Tainá
- Gioavana Cardoso
