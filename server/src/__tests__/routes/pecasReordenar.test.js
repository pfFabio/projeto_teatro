// =============================================================================
// Testes de Integração — Reordenação de Obras (PUT /api/pecas/reordenar)
// =============================================================================

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { ENV } = require('../../config/env');

jest.mock('../../lib/prisma', () => ({
  $queryRaw: jest.fn().mockResolvedValue([{ 1: 1 }]),
  $transaction: jest.fn(),
  peca: {
    update: jest.fn((args) => args),
    findMany: jest.fn(),
  },
}));

const prisma = require('../../lib/prisma');
const app = require('../../app');

describe('PUT /api/pecas/reordenar', () => {
  const tokenAdmin = jwt.sign(
    { id: 1, email: 'admin@theatrum.com', nome: 'Admin', papel: 'ADMIN' },
    ENV.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const tokenComum = jwt.sign(
    { id: 2, email: 'visitante@theatrum.com', nome: 'Visitante', papel: 'USER' },
    ENV.JWT_SECRET,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('deve retornar 401 quando nenhum token for fornecido', async () => {
    const res = await request(app)
      .put('/api/pecas/reordenar')
      .send({ pecasIds: [3, 1, 2] });

    expect(res.status).toBe(401);
  });

  test('deve retornar 403 quando o usuário não for ADMIN', async () => {
    const res = await request(app)
      .put('/api/pecas/reordenar')
      .set('Authorization', `Bearer ${tokenComum}`)
      .send({ pecasIds: [3, 1, 2] });

    expect(res.status).toBe(403);
  });

  test('deve retornar 400 quando pecasIds for vazio ou inválido', async () => {
    const res = await request(app)
      .put('/api/pecas/reordenar')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ pecasIds: [] });

    expect(res.status).toBe(400);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  test('deve atualizar a ordem das obras em transação e retornar 200', async () => {
    const listaAtualizada = [
      { id: 3, titulo: 'Romeu e Julieta', ordem: 0, fotos: [], locais: [], _count: { colaboradores: 2 } },
      { id: 1, titulo: 'Da Janela, o Mar', ordem: 1, fotos: [], locais: [], _count: { colaboradores: 16 } },
      { id: 2, titulo: 'YARA', ordem: 2, fotos: [], locais: [], _count: { colaboradores: 2 } },
    ];
    prisma.$transaction.mockResolvedValue([]);
    prisma.peca.findMany.mockResolvedValue(listaAtualizada);

    const res = await request(app)
      .put('/api/pecas/reordenar')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ pecasIds: [3, 1, 2] });

    expect(res.status).toBe(200);
    expect(res.body.pecas).toHaveLength(3);
    expect(prisma.peca.update).toHaveBeenNthCalledWith(1, { where: { id: 3 }, data: { ordem: 0 } });
    expect(prisma.peca.update).toHaveBeenNthCalledWith(2, { where: { id: 1 }, data: { ordem: 1 } });
    expect(prisma.peca.update).toHaveBeenNthCalledWith(3, { where: { id: 2 }, data: { ordem: 2 } });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });
});
