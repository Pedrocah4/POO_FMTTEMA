import { useState, useEffect } from 'react';
import {
  X,
  Trophy,
  Calendar,
  MapPin,
  Link as LinkIcon,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Check
} from 'lucide-react';
import api from '../services/api';

function obterDataHojeLocal() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export default function ModalCriarEvento({ isOpen, onClose, onSuccess }) {
  const hojeLocal = obterDataHojeLocal();

  const [nome, setNome] = useState('');
  const [data, setData] = useState('');
  const [local, setLocal] = useState('');
  const [descricao, setDescricao] = useState('');
  const [urlIngresso, setUrlIngresso] = useState('');
  const [cartazUrl, setCartazUrl] = useState('');
  const [categoriasIds, setCategoriasIds] = useState([]);

  const [categoriasDisponiveis, setCategoriasDisponiveis] = useState([]);
  const [carregandoCategorias, setCarregandoCategorias] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    setNome('');
    setData('');
    setLocal('');
    setDescricao('');
    setUrlIngresso('');
    setCartazUrl('');
    setCategoriasIds([]);
    setErro('');

    let ativo = true;
    setCarregandoCategorias(true);
    api.get('/api/eventos/categorias')
      .then((res) => {
        if (!ativo) return;
        const lista = Array.isArray(res.data) ? res.data : [];
        setCategoriasDisponiveis(lista);
      })
      .catch(() => {
        if (!ativo) return;
        setErro('Não foi possível carregar as categorias oficiais de peso.');
      })
      .finally(() => {
        if (ativo) setCarregandoCategorias(false);
      });

    return () => {
      ativo = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || salvando) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, salvando, onClose]);

  if (!isOpen) return null;

  const toggleCategoria = (id) => {
    setCategoriasIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selecionarTodasCategorias = () => {
    setCategoriasIds(categoriasDisponiveis.map((cat) => cat.id));
  };

  const limparCategorias = () => {
    setCategoriasIds([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (!nome.trim()) {
      setErro('O nome oficial do evento é obrigatório.');
      return;
    }
    if (!data) {
      setErro('Informe a data oficial do torneio.');
      return;
    }
    if (data < obterDataHojeLocal()) {
      setErro('Não é permitido criar eventos com data no passado.');
      return;
    }
    if (!local.trim()) {
      setErro('O local da competição é obrigatório.');
      return;
    }
    if (categoriasIds.length === 0) {
      setErro('Selecione ao menos uma categoria de peso para o torneio.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        nome: nome.trim(),
        data,
        local: local.trim(),
        descricao: descricao.trim() || null,
        status: 'AGENDADO',
        categoriasIds,
        urlIngresso: urlIngresso.trim() || null,
        cartazUrl: cartazUrl.trim() || null
      };

      const response = await api.post('/api/eventos', payload);
      if (onSuccess) {
        onSuccess(response.data);
      }
      onClose();
    } catch (err) {
      const msg =
        err.response?.data?.mensagem ||
        err.response?.data?.erro ||
        'Não foi possível criar o evento. Verifique os dados informados.';
      setErro(msg);
    } finally {
      setSalvando(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-fmt-dark placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue focus-visible:border-transparent transition-colors disabled:bg-slate-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overscroll-contain animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="criar-evento-title"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto text-left animate-zoom-in"
      >
        {/* Cabeçalho */}
        <div className="bg-fmt-blue px-6 py-5 text-white flex items-center justify-between border-b-4 border-fmt-red">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl border border-white/15">
              <Trophy className="w-5 h-5 text-amber-300" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">
                Logística Oficial de Competições
              </span>
              <h3 id="criar-evento-title" className="font-heading font-extrabold text-lg text-white leading-tight">
                Cadastrar Novo Evento / Torneio
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={salvando}
            aria-label="Fechar modal"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {erro && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-fmt-red shrink-0" aria-hidden="true" />
              <span>{erro}</span>
            </div>
          )}

          <div>
            <label htmlFor="evento-nome" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Nome Oficial do Evento *
            </label>
            <input
              id="evento-nome"
              name="nome"
              type="text"
              maxLength={150}
              required
              disabled={salvando}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: 2ª Etapa do Campeonato Maranhense de Muaythai…"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="evento-data" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Data Oficial *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="evento-data"
                  name="data"
                  type="date"
                  min={hojeLocal}
                  required
                  disabled={salvando}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className={`${inputClass} pl-10 tabular-nums`}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Datas no passado são bloqueadas pela federação.
              </p>
            </div>

            <div>
              <label htmlFor="evento-local" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Local / Ginásio *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="evento-local"
                  name="local"
                  type="text"
                  maxLength={200}
                  required
                  disabled={salvando}
                  value={local}
                  onChange={(e) => setLocal(e.target.value)}
                  placeholder="Ex: Ginásio Castelinho - São Luís/MA…"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>

          {/* Seleção de Categorias de Peso */}
          <fieldset className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <legend className="text-xs font-bold uppercase tracking-wider text-fmt-blue">
                Categorias de Peso Contempladas * ({categoriasIds.length} selecionadas)
              </legend>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selecionarTodasCategorias}
                  disabled={salvando || carregandoCategorias}
                  className="text-[11px] font-semibold text-fmt-blue hover:underline cursor-pointer disabled:opacity-50"
                >
                  Selecionar todas
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={limparCategorias}
                  disabled={salvando || carregandoCategorias}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-700 hover:underline cursor-pointer disabled:opacity-50"
                >
                  Limpar seleção
                </button>
              </div>
            </div>

            {carregandoCategorias ? (
              <div className="py-4 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-fmt-blue" aria-hidden="true" />
                <span>Carregando categorias oficiais…</span>
              </div>
            ) : categoriasDisponiveis.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhuma categoria de peso disponível no banco.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {categoriasDisponiveis.map((cat) => {
                  const selecionada = categoriasIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      disabled={salvando}
                      aria-pressed={selecionada}
                      onClick={() => toggleCategoria(cat.id)}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue ${
                        selecionada
                          ? 'bg-fmt-blue text-white border-fmt-blue shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-fmt-blue/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-xs font-bold truncate">{cat.nome}</span>
                        <span className={`block text-[10px] tabular-nums ${selecionada ? 'text-slate-200' : 'text-slate-500'}`}>
                          Até {cat.pesoMaximo} kg
                        </span>
                      </div>
                      {selecionada && <Check className="w-4 h-4 shrink-0 text-amber-300" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>

          <div>
            <label htmlFor="evento-descricao" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Descrição / Regulamento Resumido (Opcional)
            </label>
            <textarea
              id="evento-descricao"
              name="descricao"
              rows={2}
              disabled={salvando}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Pesagem oficial às 08h, início das preliminares às 14h…"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="evento-ingresso" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Link de Ingressos (Opcional)
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="evento-ingresso"
                  name="urlIngresso"
                  type="url"
                  disabled={salvando}
                  value={urlIngresso}
                  onChange={(e) => setUrlIngresso(e.target.value)}
                  placeholder="https://www.sympla.com.br/…"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="evento-cartaz" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                URL do Cartaz Oficial (Opcional)
              </label>
              <div className="relative">
                <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="evento-cartaz"
                  name="cartazUrl"
                  type="url"
                  disabled={salvando}
                  value={cartazUrl}
                  onChange={(e) => setCartazUrl(e.target.value)}
                  placeholder="https://…/cartaz.jpg"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>

          {/* Rodapé de Ações */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={salvando}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-fmt-red hover:bg-fmt-red-hover text-white font-heading font-bold text-xs shadow-sm transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-red focus-visible:ring-offset-1"
            >
              {salvando ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Publicando Evento…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Publicar Evento Oficial</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
