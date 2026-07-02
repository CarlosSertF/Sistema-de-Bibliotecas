const swaggerJsDoc = require('swagger-jsdoc');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Gerenciamento de Biblioteca',
      version: '1.0.0',
      description: 'Documentação do ecossistema de endpoints para o Projeto 2.',
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: {
        BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ BearerAuth: [] }],
    paths: {
      // --- AUTENTICAÇÃO ---
      '/api/auth/login': {
        post: {
          summary: 'Realiza o login e retorna o Token JWT',
          tags: ['Autenticação'],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, senha: { type: 'string' } } } } }
          },
          responses: { 200: { description: 'Login bem-sucedido' } }
        }
      },
      // --- LEITORES ---
      '/api/leitores': {
        get: {
          summary: 'Lista todos os leitores',
          tags: ['Leitores'],
          responses: { 200: { description: 'Lista de leitores' } }
        },
        post: {
          summary: 'Cadastra um novo leitor',
          tags: ['Leitores'],
          responses: { 201: { description: 'Leitor cadastrado' } }
        }
      },
      '/api/leitores/{id}/status': {
        put: {
          summary: 'Ativa ou inativa um leitor',
          tags: ['Leitores'],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string', example: 'INATIVO' } } } } } },
          responses: { 200: { description: 'Status atualizado' } }
        }
      },
      // --- LIVROS ---
      '/api/livros': {
        get: {
          summary: 'Lista todos os livros',
          tags: ['Livros'],
          responses: { 200: { description: 'Lista de livros' } }
        },
        post: {
          summary: 'Cadastra um novo livro',
          tags: ['Livros'],
          responses: { 201: { description: 'Livro cadastrado' } }
        }
      },
      // --- EMPRÉSTIMOS ---
      '/api/emprestimos': {
        get: {
          summary: 'Lista todos os empréstimos',
          tags: ['Empréstimos'],
          responses: { 200: { description: 'Lista de empréstimos' } }
        },
        post: {
          summary: 'Registra um novo empréstimo',
          tags: ['Empréstimos'],
          responses: { 201: { description: 'Empréstimo registrado' } }
        }
      }
    },
  },
  apis: [], 
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
module.exports = swaggerDocs;