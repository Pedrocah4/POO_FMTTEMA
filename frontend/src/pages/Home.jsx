import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import FmttemaLogo from '../components/FmttemaLogo';
import CalendarioEventosPublico from '../components/CalendarioEventosPublico';
import TabelaRankingEstadual from '../components/TabelaRankingEstadual';
import VitrineParceiros from '../components/VitrineParceiros';
import {
  Calendar,
  Trophy,
  LogIn,
  LayoutDashboard,
  Users,
  ChevronRight,
  Crown
} from 'lucide-react';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [resumoVivo, setResumoVivo] = useState({
    totalAtletas: null,
    totalEventosAtivos: null,
    liderGeral: null,
    carregando: true
  });

  useEffect(() => {
    let ativo = true;

    async function carregarIndicadoresPublicos() {
      const [resRanking, resEventos] = await Promise.allSettled([
        api.get('/api/publico/ranking'),
        api.get('/api/publico/eventos/ativos')
      ]);

      if (!ativo) return;

      const rankingVolume =
        resRanking.status === 'fulfilled' && Array.isArray(resRanking.value.data?.rankingVolume)
          ? resRanking.value.data.rankingVolume
          : null;

      const eventosAtivos =
        resEventos.status === 'fulfilled' && Array.isArray(resEventos.value.data)
          ? resEventos.value.data
          : null;

      setResumoVivo({
        totalAtletas: rankingVolume ? rankingVolume.length : null,
        totalEventosAtivos: eventosAtivos ? eventosAtivos.length : null,
        liderGeral: rankingVolume && rankingVolume.length > 0 ? rankingVolume[0] : null,
        carregando: false
      });
    }

    carregarIndicadoresPublicos();
    return () => {
      ativo = false;
    };
  }, []);

  const rolarParaSecao = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-fmt-light text-fmt-dark flex flex-col font-sans antialiased">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-fmt-blue focus:font-bold focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      {/* Barra de Navegação da Landing Page Oficial */}
      <header className="bg-fmt-blue text-white shadow-md border-b-4 border-fmt-red sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <FmttemaLogo size="md" light={true} />
            </Link>

            <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => rolarParaSecao('calendario-eventos')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-heading font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Calendar className="w-3.5 h-3.5 text-fmt-red" aria-hidden="true" />
                <span>Calendário & Ingressos</span>
              </button>

              <Link
                to="/ranking"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-heading font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Ranking Estadual</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-heading font-bold text-white bg-fmt-red hover:bg-fmt-red-hover shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Acessar Meu Painel</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/cadastrar"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-heading font-semibold text-slate-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Users className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>Filie-se</span>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-heading font-bold text-white bg-fmt-red hover:bg-fmt-red-hover shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Área do Filiado (Login)</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Banner Institucional da Landing Page */}
      <section className="relative bg-gradient-to-br from-fmt-blue via-slate-900 to-fmt-blue text-white border-b border-slate-800 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left">
            <div className="lg:col-span-7 xl:col-span-8 space-y-5">
              <p className="text-xs font-heading font-bold uppercase tracking-widest text-amber-300">
                Entidade Oficial de Administração do Desporto &bull; Maranhão
              </p>

              <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight">
                Federação de Muaythai Tradicional do Estado do Maranhão
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Acompanhe o calendário oficial de competições estaduais, adquira ingressos para os próximos eventos, consulte o ranking homologado de atletas por categoria e conheça nossos parceiros institucionais.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => rolarParaSecao('calendario-eventos')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-fmt-red hover:bg-fmt-red-hover text-white font-heading font-bold text-xs sm:text-sm shadow-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>Ver Agenda e Ingressos</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => rolarParaSecao('vitrine-ranking-estadual')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-heading font-bold text-xs sm:text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Trophy className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Consultar Ranking Estadual</span>
                </button>

                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-slate-200 hover:text-white text-xs sm:text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>Acesso para Atletas, Árbitros e Diretoria &rarr;</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Card Lateral de Destaques Reais da Temporada */}
            <div className="lg:col-span-5 xl:col-span-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/15 p-6 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                <FmttemaLogo size="md" showText={false} light={true} />
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-extrabold text-amber-400 block">
                    Temporada Oficial 2026
                  </span>
                  <h2 className="font-heading font-bold text-base text-white">
                    Circuito Maranhense FMTTEMA
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <Users className="w-4 h-4 text-amber-400 mb-1" aria-hidden="true" />
                  <span className="block font-heading font-black text-xl text-white tabular-nums">
                    {resumoVivo.carregando ? '…' : resumoVivo.totalAtletas ?? '—'}
                  </span>
                  <span className="text-[11px] text-slate-300">Atletas no Ranking</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <Calendar className="w-4 h-4 text-fmt-red mb-1" aria-hidden="true" />
                  <span className="block font-heading font-black text-xl text-white tabular-nums">
                    {resumoVivo.carregando ? '…' : resumoVivo.totalEventosAtivos ?? '—'}
                  </span>
                  <span className="text-[11px] text-slate-300">Etapas Oficiais Ativas</span>
                </div>
              </div>

              {resumoVivo.liderGeral && (
                <button
                  type="button"
                  onClick={() => rolarParaSecao('vitrine-ranking-estadual')}
                  className="w-full text-left p-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-amber-400/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-heading font-extrabold uppercase tracking-wider text-amber-300">
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Líder Estadual (Volume)</span>
                    </span>
                    <span className="text-[11px] font-mono font-bold text-emerald-300 tabular-nums">
                      {resumoVivo.liderGeral.vitorias}V-{resumoVivo.liderGeral.derrotas}D-{resumoVivo.liderGeral.empates}E
                    </span>
                  </div>
                  <span className="block font-heading font-bold text-sm text-white truncate">
                    {resumoVivo.liderGeral.nome}
                  </span>
                  <span className="block text-[11px] text-slate-300 truncate">
                    {resumoVivo.liderGeral.academiaNome} &bull; {resumoVivo.liderGeral.categoria}
                  </span>
                </button>
              )}

              <p className="text-[11px] text-slate-300 leading-relaxed">
                Fundada em 17/06/2016 em São Luís - MA, promovendo o Muaythai Tradicional com transparência técnica e segurança desportiva.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Conteúdo Principal da Vitrine Pública */}
      <main id="conteudo-principal" className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* 1. Calendário de Eventos Ativos e Links Externos de Ingressos (US13) */}
        <CalendarioEventosPublico />

        {/* 2. Tabelas Dinâmicas do Ranking Estadual (US12) */}
        <TabelaRankingEstadual />
      </main>

      {/* 3. Vitrine de Patrocinadores e Parceiros Oficiais (US11) */}
      <VitrineParceiros />

      {/* Rodapé Institucional Oficial */}
      <footer className="bg-white border-t border-slate-200 mt-10 py-8 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-heading font-bold text-fmt-blue text-sm">
              Federação de Muaythai Tradicional do Estado do Maranhão - FMTTEMA
            </p>
            <p className="text-slate-500 mt-1">
              CNPJ: 25.194.198/0001-** &bull; Fundada em 17/06/2016 &bull; São Luís - MA
            </p>
          </div>
          <div className="text-slate-500 text-[11px]">
            Sistema Oficial de Gestão Esportiva &bull; POO / UNDB 2026
          </div>
        </div>
      </footer>
    </div>
  );
}
