// =============================================================================
// Página Memória da Companhia — Trajetória, Espetáculos e Acervo Histórico
// Requisito da Ata #02 a partir do Portfólio Oficial Theatrum Mundi 2026
// =============================================================================

import { useState, useEffect } from 'react';
import { memoriaAPI, getMediaUrl } from '../services/api';

export default function MemoriaPage() {
  const [dadosMemoria, setDadosMemoria] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState('');

  useEffect(() => {
    async function carregar() {
      try {
        setCarregando(true);
        const res = await memoriaAPI.listar();
        setDadosMemoria(res.data);
      } catch (err) {
        console.error('Erro ao carregar dados de memória:', err);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const ITENS_PADRAO = [
    {
      id: 1,
      ano: '2012',
      titulo: 'Os Contadores',
      categoria: 'ESPETACULO',
      descricao: 'Criação voltada ao público infantojuvenil que discute o ciclo da vida e da morte por meio de fábulas universais. Acumulou mais de 20 premiações nacionais, incluindo o Prêmio Zilka Salaberry de Teatro Infantil e premiações em festivais como FENATA, FESTE de Pindamonhangaba, Festival de Chapecó e Festival de Guaçuí.',
      local: 'Teatros e festivais pelo Brasil (Circulação Nacional)',
      imagemUrl: '/uploads/obra_contadores_01.jpg',
      destaque: true,
      ordem: 1,
    },
    {
      id: 2,
      ano: '2014–2017',
      titulo: 'Francisco, do tempo em que se nascia bufão',
      categoria: 'ESPETACULO',
      descricao: 'Investigação do universo medieval e da tradição do teatro mambembe para refletir sobre espiritualidade, humanidade e marginalidade a partir de laboratórios cênicos corporais.',
      local: 'Temporadas no Rio de Janeiro e Circuito SESC em múltiplos estados',
      imagemUrl: '/uploads/obra_francisco_01.jpg',
      destaque: false,
      ordem: 2,
    },
    {
      id: 3,
      ano: '2017–2018',
      titulo: 'Romeu e Julieta',
      categoria: 'ESPETACULO',
      descricao: 'Adaptação popular e pulsante da tragédia de William Shakespeare combinando teatro físico, música ao vivo e teatro de bonecos.',
      local: 'Centro de Artes da UFF, Circuitos SESC/RJ e SESI/SP',
      imagemUrl: '/uploads/obra_romeu_01.jpg',
      destaque: false,
      ordem: 3,
    },
    {
      id: 4,
      ano: '2021–2024',
      titulo: 'YARA',
      categoria: 'ESPETACULO',
      descricao: 'Revisita o mito da Mãe D’Água a partir de uma perspectiva indígena e contemporânea, refletindo sobre o apagamento cultural e a relação entre humanidade e natureza. Contemplado por editais públicos, com mini-documentário sobre o processo criativo.',
      local: 'Temporadas no Rio de Janeiro e audiovisual',
      imagemUrl: '/uploads/obra_yara_01.jpg',
      destaque: true,
      ordem: 4,
    },
    {
      id: 5,
      ano: '2024–2026',
      titulo: 'Da Janela, o Mar',
      categoria: 'ESPETACULO',
      descricao: 'Dramaturgia poética de Angelo Faria Turci abordando sensibilidade, imaginação e neurodiversidade por meio de teatro de animação e atuação física. Contemplado pelo Edital Fluxos Fluminenses da SECEC/RJ.',
      local: 'Centro de Artes da UFF, Casa de Cultura Laura Alvim, Circulação 2026',
      imagemUrl: '/uploads/da_janela_01.jpg',
      destaque: true,
      ordem: 5,
    },
    {
      id: 6,
      ano: 'Trajetória',
      titulo: 'Ações Formativas e Pesquisa Cênica',
      categoria: 'FORMACAO',
      descricao: 'Oficinas "Por uma Teatralidade Física" e a série de debates "Encontros com o Theatrum", articulando treinamento do ator, dramaturgia do corpo, Rasaboxes e princípios do Natyasastra.',
      local: 'Centro de Artes Calouste Gulbenkian, Escola Paulo Freire e centros culturais',
      imagemUrl: '/uploads/obra_oficinas_01.jpg',
      destaque: false,
      ordem: 6,
    },
    {
      id: 7,
      ano: 'Reconhecimento',
      titulo: 'Premiações Nacionais e Editais',
      categoria: 'PREMIO',
      descricao: 'Prêmio Zilka Salaberry de Teatro Infantil, Prêmios CBTIJ, Prêmio CENYM Brasil, além de fomento via Lei Aldir Blanc, Lei Paulo Gustavo e PNAB.',
      local: 'Nacional',
      destaque: true,
      ordem: 7,
    },
  ];

  const itens = (dadosMemoria?.itens && dadosMemoria.itens.length > 0) ? dadosMemoria.itens : ITENS_PADRAO;
  const companhia = dadosMemoria?.companhia || {
    nome: 'Theatrum Mundi',
    diretor: 'Angelo Faria Turci',
    fundacao: '2012',
    cidade: 'Maricá / Rio de Janeiro, RJ',
    curriculoPdfUrl: '/downloads/PORTFOLIO_CURRICULO_THEATRUM_2026.pdf',
  };

  const itensFiltrados = filtroCategoria
    ? itens.filter((i) => i.categoria === filtroCategoria)
    : itens;

  const categorias = [
    { valor: '', rotulo: 'Todos os Marcos' },
    { valor: 'ESPETACULO', rotulo: '🎭 Espetáculos' },
    { valor: 'PREMIO', rotulo: '🏆 Prêmios & Editais' },
    { valor: 'FORMACAO', rotulo: '🎓 Formação & Pesquisa' },
  ];

  return (
    <div className="pagina-conteudo memoria-pagina">
      {/* 1. HERO HEADER */}
      <section className="memoria-hero">
        <span className="home-secao-kicker">Histórico & Dossiê Cênico</span>
        <h1 className="titulo-secao">Trajetória Theatrum Mundi</h1>
        <p className="memoria-lead">
          Fundada em 2012 no Rio de Janeiro pelo dramaturgo e encenador{' '}
          <strong>{companhia.diretor}</strong>, a Theatrum compreende o palco como território
          de reflexão crítica, experimentação estética e diálogo vivo entre tradição e contemporaneidade.
        </p>

        <div className="memoria-hero-acoes">
          <a
            href={companhia.curriculoPdfUrl}
            download="PORTFOLIO_DOSSIE_THEATRUM_2026.pdf"
            className="btn btn-primario btn-dossie"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="icone-dossie">📄</span>
            <span>Baixar Dossiê Artístico & Portfólio (PDF)</span>
          </a>
        </div>
      </section>

      {/* 2. ESTATÍSTICAS E RECONHECIMENTOS */}
      <section className="memoria-stats-grid">
        <div className="memoria-stat-card">
          <div className="memoria-stat-icone-wrapper">
            <span className="memoria-stat-icone">🎭</span>
          </div>
          <span className="memoria-stat-numero">2012</span>
          <span className="memoria-stat-label">Ano de Criação</span>
          <span className="memoria-stat-desc">Pesquisa continuada de linguagem cênica e tradição</span>
        </div>
        <div className="memoria-stat-card">
          <div className="memoria-stat-icone-wrapper">
            <span className="memoria-stat-icone">🏆</span>
          </div>
          <span className="memoria-stat-numero">+20</span>
          <span className="memoria-stat-label">Premiações & Editais</span>
          <span className="memoria-stat-desc">Zilka Salaberry, FENATA, CBTIJ e CENYM</span>
        </div>
        <div className="memoria-stat-card">
          <div className="memoria-stat-icone-wrapper">
            <span className="memoria-stat-icone">🏛️</span>
          </div>
          <span className="memoria-stat-numero">Nacional</span>
          <span className="memoria-stat-label">Circulação Cultural</span>
          <span className="memoria-stat-desc">Temporadas UFF, Laura Alvim, SESC e festivais</span>
        </div>
      </section>

      {/* 3. FILTROS DA LINHA DO TEMPO */}
      <div className="memoria-filtros-bar">
        <div className="filtros-grupo">
          {categorias.map((c) => (
            <button
              key={c.valor}
              className={`btn btn-sm ${filtroCategoria === c.valor ? 'btn-primario' : 'btn-secundario'}`}
              onClick={() => setFiltroCategoria(c.valor)}
            >
              {c.rotulo}
            </button>
          ))}
        </div>
      </div>

      {/* 4. LINHA DO TEMPO CRONOLÓGICA */}
      {carregando ? (
        <div className="carregando-container">
          <div className="spinner" />
          <p>Carregando acervo histórico...</p>
        </div>
      ) : (
        <div className="memoria-timeline">
          {itensFiltrados.map((item, idx) => (
            <div
              key={item.id || idx}
              className={`memoria-timeline-item ${item.destaque ? 'item-destaque' : ''}`}
            >
              {/* Coluna 1: Ano da Obra / Marco (Desktop) */}
              <div className="memoria-timeline-data">
                <span className="memoria-timeline-ano-texto">{item.ano}</span>
              </div>

              {/* Coluna 2: Eixo Vertical & Marcador Central */}
              <div className="memoria-timeline-eixo" aria-hidden="true">
                <div className="memoria-timeline-ponto" />
              </div>

              {/* Coluna 3: Card de Conteúdo Histórico */}
              <div className={`memoria-timeline-conteudo card ${item.imagemUrl ? 'com-imagem' : ''}`}>
                {item.imagemUrl && (
                  <div className="memoria-card-midia">
                    <img
                      src={getMediaUrl(item.imagemUrl)}
                      alt={item.titulo}
                      className="memoria-card-imagem"
                      loading="lazy"
                      onError={(e) => {
                        const card = e.target.closest('.memoria-timeline-conteudo');
                        if (card) card.classList.remove('com-imagem');
                        if (e.target.parentElement) e.target.parentElement.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                <div className="memoria-card-body">
                  <div className="memoria-card-cabecalho">
                    <span className="memoria-badge-ano-mobile">{item.ano}</span>
                    <span className={`tag tag-categoria-${item.categoria.toLowerCase()}`}>
                      {item.categoria === 'ESPETACULO'
                        ? '🎭 Espetáculo'
                        : item.categoria === 'PREMIO'
                        ? '🏆 Premiação'
                        : '🎓 Formação'}
                    </span>
                    {item.destaque && <span className="tag-destaque-badge">⭐ Destaque</span>}
                  </div>

                  <h3 className="memoria-card-titulo">{item.titulo}</h3>
                  <p className="memoria-card-desc">{item.descricao}</p>

                  {item.local && (
                    <div className="memoria-card-rodape">
                      <div className="memoria-card-local">
                        <span className="icone-local">📍</span>
                        <span>{item.local}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. SEÇÃO INSTITUCIONAL & SEDE */}
      <section className="memoria-sede card">
        <div className="memoria-sede-conteudo">
          <span className="subtitulo-secao">Núcleo Criativo</span>
          <h3>🏛️ Sede Artística & Pesquisa</h3>
          <p>
            O núcleo de criação e laboratórios do grupo está sediado em Itaipuaçú, Maricá/RJ,
            onde acontecem os treinamentos corporais do ator, as pesquisas dramatúrgicas
            e a concepção visual dos espetáculos.
          </p>
          <div className="memoria-sede-meta">
            <div className="memoria-sede-item">
              <span className="memoria-sede-icone">📍</span>
              <div className="memoria-sede-item-texto">
                <strong>Endereço</strong>
                <span>Silvana da Costa, 437, Itaipuaçú - Maricá/RJ</span>
              </div>
            </div>
            <a href="mailto:ciatheatrum@gmail.com" className="memoria-sede-item link-item" title="Enviar e-mail">
              <span className="memoria-sede-icone">✉️</span>
              <div className="memoria-sede-item-texto">
                <strong>E-mail Oficial</strong>
                <span>ciatheatrum@gmail.com</span>
              </div>
            </a>
            <a href="https://wa.me/5521973092514" target="_blank" rel="noopener noreferrer" className="memoria-sede-item link-item" title="Falar no WhatsApp">
              <span className="memoria-sede-icone">📱</span>
              <div className="memoria-sede-item-texto">
                <strong>Telefone / WhatsApp</strong>
                <span>+55 (21) 97309-2514</span>
              </div>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

