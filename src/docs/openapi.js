const bearerAuth = [{ bearerAuth: [] }];

const uuidExample = '550e8400-e29b-41d4-a716-446655440000';

function jsonResponse(description, schema) {
  return {
    description,
    ...(schema && {
      content: {
        'application/json': {
          schema,
        },
      },
    }),
  };
}

function requestBody(schema) {
  return {
    required: true,
    content: {
      'application/json': {
        schema,
      },
    },
  };
}

function ref(name) {
  return {
    $ref: `#/components/schemas/${name}`,
  };
}

function arrayOf(name) {
  return {
    type: 'array',
    items: ref(name),
  };
}

function errorResponses(...codes) {
  const descriptions = {
    400: 'Dados inválidos',
    401: 'Autenticação necessária ou token inválido',
    403: 'Acesso não permitido',
    404: 'Recurso não encontrado',
    409: 'Conflito ou violação de regra de negócio',
    413: 'Arquivo ou requisição acima do limite',
    415: 'Formato de arquivo não permitido',
    429: 'Limite de requisições excedido',
    500: 'Erro interno do servidor',
    502: 'Falha no serviço de armazenamento',
  };

  return Object.fromEntries(
    codes.map((code) => [code, jsonResponse(descriptions[code], ref('Error'))]),
  );
}

function pathParameter(name, description) {
  return {
    name,
    in: 'path',
    required: true,
    description,
    schema: {
      type: 'string',
      format: 'uuid',
      example: uuidExample,
    },
  };
}

const eventId = pathParameter('id', 'Identificador do evento');

const registrationId = pathParameter('id', 'Identificador da inscrição');

const userId = pathParameter('id', 'Identificador do usuário');

const certificateCode = pathParameter('code', 'Código de validação do certificado');

const openapi = {
  openapi: '3.0.3',

  info: {
    title: 'AcadEvent API',
    version: '1.0.0',
    description: `
API REST para gerenciamento de eventos acadêmicos.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Controle de acesso baseado em perfis.
- Gerenciamento de eventos acadêmicos.
- Inscrições e controle de vagas.
- Registro de presença.
- Emissão e validação de certificados.
- Upload de imagens.

## Autenticação

Realize o login em POST /auth/login, copie o token retornado
e utilize o botão Authorize para acessar as rotas protegidas.

## Perfis de acesso

- PARTICIPANT: participante.
- ORGANIZER: organizador.
- ADMIN: administrador.

Projeto acadêmico desenvolvido para a disciplina de Web II.
`,
  },

  servers: [
    {
      url: '/api/v1',
      description: 'Servidor atual',
    },
  ],

  tags: [
    { name: 'Sistema' },
    { name: 'Autenticação' },
    { name: 'Usuários' },
    { name: 'Eventos' },
    { name: 'Inscrições' },
    { name: 'Presença e certificados' },
    { name: 'Upload de imagens' },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },

    schemas: {
      Error: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'string',
            example: 'Dados inválidos',
          },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },

      User: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          name: {
            type: 'string',
            example: 'Participante Exemplo',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'participante@example.com',
          },
          role: {
            type: 'string',
            enum: ['PARTICIPANT', 'ORGANIZER', 'ADMIN'],
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },

      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: {
            type: 'string',
            minLength: 3,
            maxLength: 100,
            example: 'Participante Exemplo',
          },
          email: {
            type: 'string',
            format: 'email',
            maxLength: 254,
            example: 'participante@example.com',
          },
          password: {
            type: 'string',
            format: 'password',
            minLength: 8,
            description: 'Máximo de 72 bytes em UTF-8.',
            example: 'SenhaExemplo123!',
          },
        },
      },

      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            example: 'participante@example.com',
          },
          password: {
            type: 'string',
            format: 'password',
            example: 'SenhaExemplo123!',
          },
        },
      },

      LoginResponse: {
        type: 'object',
        properties: {
          token: {
            type: 'string',
            example: 'eyJhbGciOiJIUzI1NiJ9...',
          },
          tokenType: {
            type: 'string',
            example: 'Bearer',
          },
          user: ref('User'),
        },
      },

      RoleInput: {
        type: 'object',
        required: ['role'],
        properties: {
          role: {
            type: 'string',
            enum: ['PARTICIPANT', 'ORGANIZER', 'ADMIN'],
            example: 'ORGANIZER',
          },
        },
      },

      EventInput: {
        type: 'object',
        required: [
          'title',
          'description',
          'location',
          'startDate',
          'endDate',
          'capacity',
          'workload',
        ],
        properties: {
          title: {
            type: 'string',
            minLength: 5,
            maxLength: 150,
            example: 'Semana Acadêmica de Computação',
          },
          description: {
            type: 'string',
            minLength: 10,
            maxLength: 3000,
            example: 'Evento acadêmico sobre tecnologia.',
          },
          location: {
            type: 'string',
            minLength: 3,
            maxLength: 200,
            example: 'IFNMG - Campus Salinas',
          },
          startDate: {
            type: 'string',
            format: 'date-time',
            example: '2027-06-15T14:00:00-03:00',
          },
          endDate: {
            type: 'string',
            format: 'date-time',
            example: '2027-06-15T18:00:00-03:00',
          },
          capacity: {
            type: 'integer',
            minimum: 1,
            maximum: 100000,
            example: 50,
          },
          workload: {
            type: 'integer',
            minimum: 1,
            maximum: 1000,
            example: 4,
          },
        },
      },

      Event: {
        allOf: [
          ref('EventInput'),
          {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                format: 'uuid',
              },
              imageUrl: {
                type: 'string',
                format: 'uri',
                nullable: true,
              },
              organizerId: {
                type: 'string',
                format: 'uuid',
              },
              organizer: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    format: 'uuid',
                  },
                  name: { type: 'string' },
                },
              },
              confirmedRegistrations: {
                type: 'integer',
                example: 10,
              },
              availableSpots: {
                type: 'integer',
                example: 40,
              },
              createdAt: {
                type: 'string',
                format: 'date-time',
              },
              updatedAt: {
                type: 'string',
                format: 'date-time',
              },
            },
          },
        ],
      },

      EventList: {
        type: 'object',
        properties: {
          data: arrayOf('Event'),
          pagination: {
            type: 'object',
            properties: {
              page: { type: 'integer' },
              limit: { type: 'integer' },
              total: { type: 'integer' },
              totalPages: { type: 'integer' },
            },
          },
        },
      },

      EventSummary: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          location: { type: 'string' },
          startDate: {
            type: 'string',
            format: 'date-time',
          },
          endDate: {
            type: 'string',
            format: 'date-time',
          },
          workload: { type: 'integer' },
        },
      },

      Registration: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          userId: {
            type: 'string',
            format: 'uuid',
          },
          eventId: {
            type: 'string',
            format: 'uuid',
          },
          status: {
            type: 'string',
            enum: ['CONFIRMED', 'CANCELED'],
          },
          attended: {
            type: 'boolean',
            example: false,
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
          event: ref('EventSummary'),
          certificate: {
            type: 'object',
            nullable: true,
            properties: {
              id: { type: 'string', format: 'uuid' },
              code: { type: 'string', format: 'uuid' },
              issuedAt: {
                type: 'string',
                format: 'date-time',
              },
            },
          },
        },
      },

      ParticipantList: {
        type: 'object',
        properties: {
          eventId: { type: 'string', format: 'uuid' },
          eventTitle: { type: 'string' },
          capacity: { type: 'integer' },
          confirmedRegistrations: { type: 'integer' },
          availableSpots: { type: 'integer' },
          participants: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                status: {
                  type: 'string',
                  enum: ['CONFIRMED'],
                },
                attended: { type: 'boolean' },
                createdAt: {
                  type: 'string',
                  format: 'date-time',
                },
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    email: {
                      type: 'string',
                      format: 'email',
                    },
                  },
                },
              },
            },
          },
        },
      },

      AttendanceInput: {
        type: 'object',
        required: ['attended'],
        properties: {
          attended: {
            type: 'boolean',
            example: true,
          },
        },
      },

      Certificate: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
          },
          code: {
            type: 'string',
            format: 'uuid',
          },
          issuedAt: {
            type: 'string',
            format: 'date-time',
          },
          participant: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              name: { type: 'string' },
            },
          },
          event: ref('EventSummary'),
        },
      },

      CertificateValidation: {
        type: 'object',
        properties: {
          valid: {
            type: 'boolean',
            example: true,
          },
          code: {
            type: 'string',
            format: 'uuid',
          },
          issuedAt: {
            type: 'string',
            format: 'date-time',
          },
          participant: {
            type: 'object',
            properties: {
              name: { type: 'string' },
            },
          },
          event: ref('EventSummary'),
        },
      },
    },
  },

  paths: {
    '/': {
      get: {
        tags: ['Sistema'],
        summary: 'Consultar informações da API',
        responses: {
          200: jsonResponse('Informações da API', {
            type: 'object',
            properties: {
              name: { type: 'string', example: 'AcadEvent' },
              version: { type: 'string', example: '1.0.0' },
              description: { type: 'string' },
            },
          }),
        },
      },
    },

    '/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Verificar funcionamento da API',
        responses: {
          200: jsonResponse('API operacional', {
            type: 'object',
            properties: {
              status: { type: 'string', example: 'ok' },
              message: { type: 'string' },
            },
          }),
        },
      },
    },

    '/auth/register': {
      post: {
        tags: ['Autenticação'],
        summary: 'Cadastrar participante',
        description: 'Todo cadastro público recebe o perfil PARTICIPANT.',
        requestBody: requestBody(ref('RegisterInput')),
        responses: {
          201: jsonResponse('Usuário cadastrado', ref('User')),
          ...errorResponses(400, 409, 429, 500),
        },
      },
    },

    '/auth/login': {
      post: {
        tags: ['Autenticação'],
        summary: 'Realizar login',
        requestBody: requestBody(ref('LoginInput')),
        responses: {
          200: jsonResponse('Autenticação realizada', ref('LoginResponse')),
          ...errorResponses(400, 401, 429, 500),
        },
      },
    },

    '/users/me': {
      get: {
        tags: ['Usuários'],
        summary: 'Consultar meu perfil',
        security: bearerAuth,
        responses: {
          200: jsonResponse('Perfil autenticado', ref('User')),
          ...errorResponses(401, 404, 500),
        },
      },
    },

    '/users': {
      get: {
        tags: ['Usuários'],
        summary: 'Listar usuários',
        description: 'Restrito ao administrador.',
        security: bearerAuth,
        responses: {
          200: jsonResponse('Lista de usuários', arrayOf('User')),
          ...errorResponses(401, 403, 500),
        },
      },
    },

    '/users/{id}/role': {
      patch: {
        tags: ['Usuários'],
        summary: 'Alterar perfil de acesso',
        description: 'Restrito ao administrador. Não permite alterar o próprio perfil.',
        security: bearerAuth,
        parameters: [userId],
        requestBody: requestBody(ref('RoleInput')),
        responses: {
          200: jsonResponse('Perfil atualizado', ref('User')),
          ...errorResponses(400, 401, 403, 404, 500),
        },
      },
    },

    '/events': {
      get: {
        tags: ['Eventos'],
        summary: 'Listar eventos acadêmicos',
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              maximum: 100000,
              default: 1,
            },
          },
          {
            name: 'limit',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              default: 10,
            },
          },
          {
            name: 'search',
            in: 'query',
            schema: {
              type: 'string',
              maxLength: 150,
            },
          },
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['upcoming', 'ongoing', 'finished'],
            },
          },
        ],
        responses: {
          200: jsonResponse('Lista de eventos', ref('EventList')),
          ...errorResponses(400, 500),
        },
      },

      post: {
        tags: ['Eventos'],
        summary: 'Criar evento acadêmico',
        description: 'Restrito a administradores e organizadores. O início deve ser futuro.',
        security: bearerAuth,
        requestBody: requestBody(ref('EventInput')),
        responses: {
          201: jsonResponse('Evento criado', ref('Event')),
          ...errorResponses(400, 401, 403, 500),
        },
      },
    },

    '/events/{id}': {
      get: {
        tags: ['Eventos'],
        summary: 'Consultar evento',
        parameters: [eventId],
        responses: {
          200: jsonResponse('Evento encontrado', ref('Event')),
          ...errorResponses(400, 404, 500),
        },
      },

      put: {
        tags: ['Eventos'],
        summary: 'Atualizar evento',
        description:
          'Restrito ao organizador responsável ou administrador. Envie todos os campos editáveis.',
        security: bearerAuth,
        parameters: [eventId],
        requestBody: requestBody(ref('EventInput')),
        responses: {
          200: jsonResponse('Evento atualizado', ref('Event')),
          ...errorResponses(400, 401, 403, 404, 409, 500),
        },
      },

      delete: {
        tags: ['Eventos'],
        summary: 'Excluir evento',
        description: 'Eventos com histórico de inscrições não podem ser excluídos.',
        security: bearerAuth,
        parameters: [eventId],
        responses: {
          204: {
            description: 'Evento excluído',
          },
          ...errorResponses(400, 401, 403, 404, 409, 500),
        },
      },
    },

    '/events/{id}/register': {
      post: {
        tags: ['Inscrições'],
        summary: 'Realizar inscrição em evento',
        description: 'Exige autenticação, disponibilidade de vagas e evento ainda não iniciado.',
        security: bearerAuth,
        parameters: [eventId],
        responses: {
          201: jsonResponse('Inscrição confirmada', ref('Registration')),
          ...errorResponses(400, 401, 404, 409, 500),
        },
      },
    },

    '/events/{id}/participants': {
      get: {
        tags: ['Inscrições'],
        summary: 'Listar participantes confirmados',
        description: 'Restrito ao organizador responsável ou administrador.',
        security: bearerAuth,
        parameters: [eventId],
        responses: {
          200: jsonResponse('Lista de participantes', ref('ParticipantList')),
          ...errorResponses(400, 401, 403, 404, 500),
        },
      },
    },

    '/registrations/me': {
      get: {
        tags: ['Inscrições'],
        summary: 'Consultar minhas inscrições',
        security: bearerAuth,
        responses: {
          200: jsonResponse('Lista de inscrições', arrayOf('Registration')),
          ...errorResponses(401, 500),
        },
      },
    },

    '/registrations/{id}': {
      delete: {
        tags: ['Inscrições'],
        summary: 'Cancelar inscrição',
        description:
          'O usuário pode cancelar somente sua própria inscrição antes do início do evento.',
        security: bearerAuth,
        parameters: [registrationId],
        responses: {
          200: jsonResponse('Inscrição cancelada', ref('Registration')),
          ...errorResponses(400, 401, 403, 404, 409, 500),
        },
      },
    },

    '/registrations/{id}/attendance': {
      patch: {
        tags: ['Presença e certificados'],
        summary: 'Registrar presença',
        description:
          'Restrito ao organizador responsável ou administrador, após o início do evento.',
        security: bearerAuth,
        parameters: [registrationId],
        requestBody: requestBody(ref('AttendanceInput')),
        responses: {
          200: jsonResponse('Presença atualizada', ref('Registration')),
          ...errorResponses(400, 401, 403, 404, 409, 500),
        },
      },
    },

    '/registrations/{id}/certificate': {
      post: {
        tags: ['Presença e certificados'],
        summary: 'Emitir registro de certificado',
        description: 'Exige evento encerrado, inscrição confirmada e presença registrada.',
        security: bearerAuth,
        parameters: [registrationId],
        responses: {
          201: jsonResponse('Certificado emitido', ref('Certificate')),
          ...errorResponses(400, 401, 403, 404, 409, 500),
        },
      },
    },

    '/certificates/me': {
      get: {
        tags: ['Presença e certificados'],
        summary: 'Consultar meus certificados',
        security: bearerAuth,
        responses: {
          200: jsonResponse('Lista de certificados', arrayOf('Certificate')),
          ...errorResponses(401, 500),
        },
      },
    },

    '/certificates/validate/{code}': {
      get: {
        tags: ['Presença e certificados'],
        summary: 'Validar certificado publicamente',
        parameters: [certificateCode],
        responses: {
          200: jsonResponse('Certificado válido', ref('CertificateValidation')),
          ...errorResponses(400, 404, 500),
        },
      },
    },

    '/events/{id}/image': {
      post: {
        tags: ['Upload de imagens'],
        summary: 'Enviar ou substituir imagem de evento',
        description:
          'Aceita JPEG, PNG e WebP de até 3 MB. Restrito ao organizador responsável ou administrador.',
        security: bearerAuth,
        parameters: [eventId],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: {
                    type: 'string',
                    format: 'binary',
                  },
                },
              },
            },
          },
        },
        responses: {
          200: jsonResponse('Imagem armazenada', ref('Event')),
          ...errorResponses(400, 401, 403, 404, 413, 415, 500, 502),
        },
      },

      delete: {
        tags: ['Upload de imagens'],
        summary: 'Remover imagem do evento',
        description:
          'Remove a associação no banco, sem excluir fisicamente o arquivo do Uploadcare.',
        security: bearerAuth,
        parameters: [eventId],
        responses: {
          200: jsonResponse('Imagem removida', ref('Event')),
          ...errorResponses(400, 401, 403, 404, 500),
        },
      },
    },
  },
};

export default openapi;
