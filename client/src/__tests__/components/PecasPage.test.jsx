// =============================================================================
// Testes de Componente — PecasPage (Catálogo e Reordenação de Obras)
// =============================================================================

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PecasPage from '../../pages/PecasPage';

vi.mock('../../services/api', () => ({
  pecasAPI: {
    listar: vi.fn(),
    reordenar: vi.fn(),
  },
  getMediaUrl: (url) => url,
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

import { pecasAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

describe('Página PecasPage', () => {
  const pecasMock = [
    {
      id: 1,
      titulo: 'Da Janela, o Mar',
      resumo: 'Espetáculo poético',
      status: 'EM_CARTAZ',
      fotos: [{ url: '/uploads/da_janela_01.jpg' }],
      _count: { colaboradores: 16 },
    },
    {
      id: 2,
      titulo: 'YARA',
      resumo: 'Mito da Mãe D’Água',
      status: 'EM_REPERTORIO',
      fotos: [{ url: '/uploads/obra_yara_01.jpg' }],
      _count: { colaboradores: 2 },
    },
    {
      id: 3,
      titulo: 'Romeu e Julieta',
      resumo: 'Adaptação popular',
      status: 'EM_REPERTORIO',
      fotos: [{ url: '/uploads/obra_romeu_01.jpg' }],
      _count: { colaboradores: 2 },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    pecasAPI.listar.mockResolvedValue({ data: { pecas: pecasMock, totalPaginas: 1 } });
    pecasAPI.reordenar.mockResolvedValue({ data: { mensagem: 'ok', pecas: pecasMock } });
  });

  it('não deve exibir botão de reordenar para visitante comum', async () => {
    useAuth.mockReturnValue({ ehAdmin: false });

    render(
      <BrowserRouter>
        <PecasPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Da Janela, o Mar')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /Reordenar Obras/i })).not.toBeInTheDocument();
  });

  it('deve permitir ao admin mover obra com as setas e salvar a nova ordem', async () => {
    useAuth.mockReturnValue({ ehAdmin: true });

    render(
      <BrowserRouter>
        <PecasPage />
      </BrowserRouter>
    );

    const btnReordenar = await screen.findByRole('button', { name: /Reordenar Obras/i });
    fireEvent.click(btnReordenar);

    const btnMoverYara = await screen.findByRole('button', { name: /Mover YARA para esquerda/i });
    fireEvent.click(btnMoverYara);

    const btnSalvar = screen.getByRole('button', { name: /Salvar Ordem/i });
    fireEvent.click(btnSalvar);

    await waitFor(() => {
      expect(pecasAPI.reordenar).toHaveBeenCalledWith([2, 1, 3]);
    });
  });
});
