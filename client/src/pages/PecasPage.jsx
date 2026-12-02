// =============================================================================
// Página de Obras — Catálogo de espetáculos com filtros e busca
// Otimizado com useCallback e dependências controladas
// =============================================================================

import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { pecasAPI, getMediaUrl } from '../services/api';
import { getTag, statusFiltros } from '../constants/statusPeca';
import { PECAS_OFICIAIS } from '../constants/pecasOficiais';
import { useAuth } from '../context/AuthContext';
import defaultCover from '../assets/theatre-placeholder.jpg';

export default function PecasPage() {
  const { ehAdmin } = useAuth();
  const [pecas, setPecas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  // Estados para reordenação de obras (admin only)
  const [modoReordenar, setModoReordenar] = useState(false);
  const [pecasSnapshot, setPecasSnapshot] = useState([]);
  const [salvandoOrdem, setSalvandoOrdem] = useState(false);
  const [feedbackOrdem, setFeedbackOrdem] = useState(null);
  const [indiceArrastado, setIndiceArrastado] = useState(null);
  const [indiceAlvo, setIndiceAlvo] = useState(null);

  const carregarPecas = useCallback(async (paramsBusca) => {
    try {
      setCarregando(true);
      const params = {
        pagina: paramsBusca.pagina,
        limite: 12,
        ...(paramsBusca.status ? { status: paramsBusca.status } : {}),
        ...(paramsBusca.busca ? { busca: paramsBusca.busca } : {}),
      };

      let pecasLista = [];
      try {
        const res = await pecasAPI.listar(params);
        pecasLista = res.data?.pecas || [];
        setTotalPaginas(res.data?.totalPaginas || 1);
      } catch (errApi) {
        console.warn('API indisponível em Obras. Usando acervo oficial Theatrum:', errApi);
        pecasLista = PECAS_OFICIAIS;
        setTotalPaginas(1);
      }

      if (pecasLista.length === 0 && !paramsBusca.busca && !paramsBusca.status) {
        pecasLista = PECAS_OFICIAIS;
      } else {
        // Enriquecer fotos oficiais se a peça no backend não possuir fotos
        pecasLista = pecasLista.map((p) => {
          if (!p.fotos || p.fotos.length === 0) {
            const oficial = PECAS_OFICIAIS.find(
              (o) => o.titulo.trim().toLowerCase() === p.titulo.trim().toLowerCase()
            );
            if (oficial && oficial.fotos?.length > 0) {
              return { ...p, fotos: oficial.fotos };
            }
          }
          return p;
        });
      }

      // Aplica filtros se veio do fallback estático
      if (paramsBusca.status) {
        pecasLista = pecasLista.filter((p) => p.status === paramsBusca.status);
      }
      if (paramsBusca.busca) {
        const termo = paramsBusca.busca.toLowerCase();
        pecasLista = pecasLista.filter(
          (p) =>
            p.titulo?.toLowerCase().includes(termo) ||
            p.resumo?.toLowerCase().includes(termo)
        );
      }

      setPecas(pecasLista);
    } catch (erro) {
      console.error('Erro ao carregar obras:', erro);
      setPecas(PECAS_OFICIAIS);
    } finally {
      setCarregando(false);
    }
  }, []);

  // Efeito para recarregar quando status ou página mudam
  useEffect(() => {
    if (modoReordenar) return;
    carregarPecas({ pagina, status: filtroStatus, busca });
  }, [filtroStatus, pagina, modoReordenar, carregarPecas]);

  // Debounce para busca
  useEffect(() => {
    if (modoReordenar) return;
    const timer = setTimeout(() => {
      setPagina(1);
      carregarPecas({ pagina: 1, status: filtroStatus, busca });
    }, 400);

    return () => clearTimeout(timer);
  }, [busca, filtroStatus, modoReordenar, carregarPecas]);

  async function iniciarReordenacao() {
    setFeedbackOrdem(null);
    setBusca('');
    setFiltroStatus('');
    setPagina(1);
    try {
      setCarregando(true);
      const res = await pecasAPI.listar({ limite: 100 });
      const lista = res.data?.pecas?.length ? res.data.pecas : PECAS_OFICIAIS;
      setPecas(lista);
      setPecasSnapshot(lista);
      setTotalPaginas(1);
      setModoReordenar(true);
    } catch {
      setPecasSnapshot(pecas);
      setModoReordenar(true);
    } finally {
      setCarregando(false);
    }
  }

  function cancelarReordenacao() {
    setPecas(pecasSnapshot);
    setModoReordenar(false);
    setIndiceArrastado(null);
    setIndiceAlvo(null);
  }

  function moverObra(idxOrigem, idxDestino) {
    if (idxDestino < 0 || idxDestino >= pecas.length || idxOrigem === idxDestino) return;
    setPecas((prev) => {
      const nova = [...prev];
      const [item] = nova.splice(idxOrigem, 1);
      nova.splice(idxDestino, 0, item);
      return nova;
    });
  }

  async function salvarNovaOrdem() {
    try {
      setSalvandoOrdem(true);
      setFeedbackOrdem(null);
      await pecasAPI.reordenar(pecas.map((p) => p.id));
      setModoReordenar(false);
      setFeedbackOrdem({ tipo: 'sucesso', texto: 'Ordem das obras salva com sucesso!' });
      await carregarPecas({ pagina: 1, status: '', busca: '' });
    } catch (err) {
      setFeedbackOrdem({
        tipo: 'erro',
        texto: err.response?.data?.mensagem || 'Erro ao salvar a ordem das obras.',
      });
    } finally {
      setSalvandoOrdem(false);
      setIndiceArrastado(null);
      setIndiceAlvo(null);
    }
  }

  return (
    <div className="pagina-conteudo">
      <div className="pecas-header-topo">
        <div>
          <h1 className="pagina-titulo">🎭 Nossas Obras</h1>
          <p className="pagina-subtitulo">
            Explore todas as obras e produções do Theatrum
          </p>
        </div>

        {ehAdmin && !modoReordenar && (
          <button
            type="button"
            className="btn btn-secundario"
            onClick={iniciarReordenacao}
          >
            🔀 Reordenar Obras
          </button>
        )}
      </div>

      {feedbackOrdem && (
        <div
          className={`alerta ${feedbackOrdem.tipo === 'sucesso' ? 'alerta-sucesso' : 'alerta-erro'}`}
          style={{ marginBottom: 'var(--espaco-5)' }}
        >
          {feedbackOrdem.texto}
        </div>
      )}

      {modoReordenar ? (
        <div className="pecas-reordenar-barra">
          <p className="pecas-reordenar-dica">
            🔀 Arraste os cards ou use as setas <strong>← / →</strong> para definir a ordem de exibição das obras no site.
          </p>
          <div className="pecas-reordenar-acoes">
            <button
              type="button"
              className="btn btn-secundario"
              onClick={cancelarReordenacao}
              disabled={salvandoOrdem}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-primario"
              onClick={salvarNovaOrdem}
              disabled={salvandoOrdem}
            >
              {salvandoOrdem ? 'Salvando...' : '💾 Salvar Ordem'}
            </button>
          </div>
        </div>
      ) : (
        /* Barra de Filtros */
        <div className="filtros-bar">
          <input
            type="text"
            className="campo-input"
            placeholder="🔍 Buscar obra..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <div className="flex gap-2 flex-wrap">
            {statusFiltros.map((filtro) => (
              <button
                key={filtro.valor}
                className={`filtro-chip ${filtroStatus === filtro.valor ? 'ativo' : ''}`}
                onClick={() => {
                  setFiltroStatus(filtro.valor);
                  setPagina(1);
                }}
              >
                {filtro.texto}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {carregando ? (
        <div className="carregando-container">
          <div className="spinner" />
          <p>Carregando obras...</p>
        </div>
      ) : pecas.length === 0 ? (
        <div className="vazio">
          <div className="vazio-icone">🎭</div>
          <p>Nenhuma obra encontrada</p>
          {(busca || filtroStatus) && (
            <button
              className="btn btn-fantasma"
              style={{ marginTop: '16px' }}
              onClick={() => {
                setBusca('');
                setFiltroStatus('');
                setPagina(1);
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Grid de Obras */}
          <div className="pecas-grid">
            {pecas.map((peca, idx) => {
              const tag = getTag(peca.status);
              const conteudoCard = (
                <>
                  {modoReordenar && (
                    <div className="peca-card-ordem-barra">
                      <span className="peca-ordem-badge">#{idx + 1}</span>
                      <div className="peca-ordem-controles">
                        <button
                          type="button"
                          className="peca-ordem-btn"
                          onClick={() => moverObra(idx, idx - 1)}
                          disabled={idx === 0 || salvandoOrdem}
                          aria-label={`Mover ${peca.titulo} para esquerda`}
                          title="Mover para esquerda"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          className="peca-ordem-btn"
                          onClick={() => moverObra(idx, idx + 1)}
                          disabled={idx === pecas.length - 1 || salvandoOrdem}
                          aria-label={`Mover ${peca.titulo} para direita`}
                          title="Mover para direita"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="peca-card-imagem">
                    <img
                      src={peca.fotos?.[0]?.url ? getMediaUrl(peca.fotos[0].url) : defaultCover}
                      alt={peca.titulo}
                      onError={(e) => {
                        const currentSrc = e.target.src || '';
                        const fileName = currentSrc.split('/').pop()?.split('?')[0];
                        if (!e.target.dataset.triedLocal && fileName) {
                          e.target.dataset.triedLocal = 'true';
                          const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
                          e.target.src = `${baseUrl}/uploads/${fileName}`;
                          return;
                        }
                        e.target.src = defaultCover;
                      }}
                    />
                    <div className="peca-card-status">
                      <span className={`tag ${tag.classe}`}>{tag.texto}</span>
                    </div>
                  </div>
                  <div className="peca-card-corpo">
                    <h3 className="peca-card-titulo">{peca.titulo}</h3>
                    <p className="peca-card-resumo">{peca.resumo}</p>
                    <div className="peca-card-meta">
                      <span>👥 {peca._count?.colaboradores || 0} integrantes</span>
                      <span style={{ color: 'var(--cor-primaria-clara)', fontWeight: 500 }}>
                        {modoReordenar ? 'Arraste ou use as setas' : 'Ver Obra →'}
                      </span>
                    </div>
                  </div>
                </>
              );

              if (modoReordenar) {
                const estaArrastando = indiceArrastado === idx;
                const ehAlvo = indiceAlvo === idx && indiceArrastado !== idx;
                return (
                  <div
                    key={peca.id}
                    draggable={!salvandoOrdem}
                    onDragStart={() => setIndiceArrastado(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (indiceAlvo !== idx) setIndiceAlvo(idx);
                    }}
                    onDragLeave={() => {
                      if (indiceAlvo === idx) setIndiceAlvo(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (indiceArrastado !== null) {
                        moverObra(indiceArrastado, idx);
                      }
                      setIndiceArrastado(null);
                      setIndiceAlvo(null);
                    }}
                    onDragEnd={() => {
                      setIndiceArrastado(null);
                      setIndiceAlvo(null);
                    }}
                    className={`card peca-card peca-card-reordenando ${estaArrastando ? 'arrastando' : ''} ${ehAlvo ? 'alvo-drop' : ''}`}
                  >
                    {conteudoCard}
                  </div>
                );
              }

              return (
                <Link
                  to={`/obras/${peca.id}`}
                  key={peca.id}
                  className="card peca-card animar-entrada"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {conteudoCard}
                </Link>
              );
            })}
          </div>

          {/* Paginação */}
          {totalPaginas > 1 && (
            <div className="paginacao">
              <button
                className="paginacao-btn"
                onClick={() => setPagina(p => Math.max(1, p - 1))}
                disabled={pagina === 1}
              >
                ← Anterior
              </button>
              {Array.from({ length: totalPaginas }, (_, i) => (
                <button
                  key={i + 1}
                  className={`paginacao-btn ${pagina === i + 1 ? 'ativa' : ''}`}
                  onClick={() => setPagina(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="paginacao-btn"
                onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                disabled={pagina === totalPaginas}
              >
                Próxima →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
