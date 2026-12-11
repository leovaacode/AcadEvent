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
