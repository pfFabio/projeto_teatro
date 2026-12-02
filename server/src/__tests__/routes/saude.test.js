// =============================================================================
// Teste de Integração — Rota de Health Check
// Usa supertest para testar a rota sem ligar o servidor
// =============================================================================

const request = require('supertest');

jest.mock('../../lib/prisma', () => ({
  $queryRaw: jest.fn(),
}));

const prisma = require('../../lib/prisma');
const app = require('../../app');

describe('GET /api/saude', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$queryRaw.mockResolvedValue([{ 1: 1 }]);
  });

  test('deve retornar status 200, mensagem ok e banco conectado', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveProperty('status', 'ok');
    expect(resposta.body).toHaveProperty('banco', 'conectado');
    expect(resposta.body).toHaveProperty('mensagem');
    expect(resposta.body.mensagem).toContain('Theatrum');
  });

  test('deve retornar status 503 quando o banco estiver desconectado', async () => {
    prisma.$queryRaw.mockRejectedValueOnce(new Error('Conexão recusada'));
    const resposta = await request(app).get('/api/saude');

    expect(resposta.status).toBe(503);
    expect(resposta.body).toHaveProperty('status', 'degradado');
    expect(resposta.body).toHaveProperty('banco', 'desconectado');
  });

  test('deve retornar content-type JSON', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.headers['content-type']).toMatch(/json/);
  });
});

describe('Rota inexistente', () => {
  test('deve retornar 404 para rota que não existe', async () => {
    const resposta = await request(app).get('/api/rota-que-nao-existe');

    expect(resposta.status).toBe(404);
  });
});
