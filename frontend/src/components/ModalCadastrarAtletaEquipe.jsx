import { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  Building2,
  CreditCard,
  Calendar,
  Scale,
  Award,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react';
import api from '../services/api';
import { CORES_KRUANG } from './ModalEditarCartel';

const CATEGORIAS_OFICIAIS = [
  { nome: 'Peso-Mosca', limite: 51.0, label: 'Peso-Mosca (Até 51.0 kg)' },
  { nome: 'Peso-Galo', limite: 54.0, label: 'Peso-Galo (Até 54.0 kg)' },
  { nome: 'Peso-Pena', limite: 57.0, label: 'Peso-Pena (Até 57.0 kg)' },
  { nome: 'Peso-Leve', limite: 63.5, label: 'Peso-Leve (Até 63.5 kg)' },
  { nome: 'Peso-Meio-Médio', limite: 71.0, label: 'Peso-Meio-Médio (Até 71.0 kg)' },
  { nome: 'Peso-Médio', limite: 75.0, label: 'Peso-Médio (Até 75.0 kg)' },
  { nome: 'Peso-Meio-Pesado', limite: 81.0, label: 'Peso-Meio-Pesado (Até 81.0 kg)' },
  { nome: 'Peso-Pesado', limite: 91.0, label: 'Peso-Pesado (Até 91.0 kg)' },
  { nome: 'Peso-Super-Pesado', limite: Infinity, label: 'Peso-Super-Pesado (Acima de 91.0 kg)' }
];

function sugerirCategoriaPorPeso(pesoValor) {
  const num = parseFloat(pesoValor);
  if (isNaN(num) || num <= 0) return null;
  if (num <= 51.0) return 'Peso-Mosca';
  if (num <= 54.0) return 'Peso-Galo';
  if (num <= 57.0) return 'Peso-Pena';
  if (num <= 63.5) return 'Peso-Leve';
  if (num <= 71.0) return 'Peso-Meio-Médio';
  if (num <= 75.0) return 'Peso-Médio';
  if (num <= 81.0) return 'Peso-Meio-Pesado';
  if (num <= 91.0) return 'Peso-Pesado';
  return 'Peso-Super-Pesado';
}

function formatarCPF(valor) {
  const apenasNumeros = valor.replace(/\D/g, '').slice(0, 11);
  return apenasNumeros
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export default function ModalCadastrarAtletaEquipe({ isOpen, onClose, onSuccess, isAdmin = false }) {
  const [nome, setNome] = useState('');
  const [apelido, setApelido] = useState('');
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [peso, setPeso] = useState('');
  const [categoria, setCategoria] = useState('Peso-Leve');
  const [graduacao, setGraduacao] = useState('Branco');
  const [academiaId, setAcademiaId] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [minhaAcademia, setMinhaAcademia] = useState(null);
  const [academias, setAcademias] = useState([]);
  const [carregandoVinculo, setCarregandoVinculo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    setNome('');
    setApelido('');
    setCpf('');
    setDataNascimento('');
    setPeso('');
    setCategoria('Peso-Leve');
    setGraduacao('Branco');
    setAcademiaId('');
    setEmail('');
    setSenha('');
    setMostrarSenha(false);
    setErro('');

    let ativo = true;
    setCarregandoVinculo(true);

    if (isAdmin) {
      api.get('/api/academias')
        .then((res) => {
          if (!ativo) return;
          setAcademias(Array.isArray(res.data) ? res.data : []);
        })
        .catch(() => {
          if (!ativo) return;
          setAcademias([]);
        })
        .finally(() => {
          if (ativo) setCarregandoVinculo(false);
        });
    } else {
      api.get('/api/academias/me')
        .then((res) => {
          if (!ativo) return;
          const acad = res.data;
          setMinhaAcademia(acad);
          if (acad?.id) {
            setAcademiaId(String(acad.id));
          }
        })
        .catch(() => {
          if (!ativo) return;
          setMinhaAcademia(null);
          setErro('Não foi possível identificar sua agremiação autenticada.');
        })
        .finally(() => {
          if (ativo) setCarregandoVinculo(false);
        });
    }

    return () => {
      ativo = false;
    };
  }, [isOpen, isAdmin]);

  useEffect(() => {
    if (!isOpen || salvando) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, salvando, onClose]);

  if (!isOpen) return null;

  const handlePesoChange = (valor) => {
    setPeso(valor);
    const sugerida = sugerirCategoriaPorPeso(valor);
    if (sugerida) {
      setCategoria(sugerida);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (!nome.trim()) {
      setErro('O nome completo do atleta é obrigatório.');
      return;
    }
    if (!cpf.trim()) {
      setErro('O CPF do atleta é obrigatório.');
      return;
    }
    if (!dataNascimento) {
      setErro('A data de nascimento é obrigatória.');
      return;
    }
    const pesoNum = parseFloat(peso);
    if (isNaN(pesoNum) || pesoNum <= 0) {
      setErro('Informe um peso válido maior que zero.');
      return;
    }
    if (!isAdmin && !academiaId) {
      setErro('Vínculo da academia não identificado. Recarregue a página e tente novamente.');
      return;
    }
    if (!email.trim()) {
      setErro('O e-mail de acesso do atleta é obrigatório.');
      return;
    }
    if (senha.length < 6) {
      setErro('A senha inicial deve ter no mínimo 6 caracteres.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        nome: nome.trim(),
        apelido: apelido.trim() || null,
        cpf: cpf.trim(),
        dataNascimento,
        peso: pesoNum,
        categoria,
        graduacao,
        email: email.trim(),
        senha,
        academiaId: academiaId ? Number(academiaId) : null
      };

      const response = await api.post('/api/atletas', payload);
      if (onSuccess) {
        onSuccess(response.data);
      }
      onClose();
    } catch (err) {
      const msg =
        err.response?.data?.mensagem ||
        err.response?.data?.erro ||
        'Não foi possível cadastrar o atleta. Verifique os dados informados.';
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
        aria-labelledby="cadastrar-atleta-title"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto text-left animate-zoom-in"
      >
        {/* Cabeçalho */}
        <div className="bg-fmt-blue px-6 py-5 text-white flex items-center justify-between border-b-4 border-fmt-red">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl border border-white/15">
              <UserPlus className="w-5 h-5 text-amber-300" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">
                Gestão de Plantel &bull; Vínculo Oficial 1:N
              </span>
              <h3 id="cadastrar-atleta-title" className="font-heading font-extrabold text-lg text-white leading-tight">
                Cadastrar Atleta na Equipe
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Vínculo Oficial da Agremiação */}
          {!isAdmin && (
            <div className="p-3.5 rounded-xl bg-fmt-blue-light border border-blue-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-fmt-blue shrink-0" aria-hidden="true" />
                <div className="text-xs">
                  <span className="text-slate-600 font-medium">Agremiação: </span>
                  <strong className="text-fmt-blue font-heading">
                    {carregandoVinculo
                      ? 'Carregando…'
                      : minhaAcademia
                      ? `${minhaAcademia.nome}${minhaAcademia.cidade ? ` (${minhaAcademia.cidade})` : ''}`
                      : 'Não identificada'}
                  </strong>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white text-fmt-blue border border-blue-200">
                Vínculo Automático
              </span>
            </div>
          )}

          {/* Aviso de Status Inicial PENDENTE_APROVACAO (US02) */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Conforme regulamento da FMTTEMA, o atleta cadastrado nasce vinculado à agremiação com o status{' '}
              <strong className="font-mono bg-amber-100 px-1 py-0.5 rounded border border-amber-300">
                PENDENTE_APROVACAO
              </strong>{' '}
              até a validação documental pela diretoria.
            </span>
          </div>

          {erro && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-fmt-red shrink-0" aria-hidden="true" />
              <span>{erro}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cad-atleta-nome" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Nome Completo *
              </label>
              <input
                id="cad-atleta-nome"
                name="nome"
                type="text"
                required
                autoComplete="name"
                disabled={salvando}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: João Pedro Silva…"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="cad-atleta-apelido" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Apelido de Ringue (Opcional)
              </label>
              <input
                id="cad-atleta-apelido"
                name="apelido"
                type="text"
                autoComplete="nickname"
                disabled={salvando}
                value={apelido}
                onChange={(e) => setApelido(e.target.value)}
                placeholder="Ex: Furacão…"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cad-atleta-cpf" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                CPF *
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="cad-atleta-cpf"
                  name="cpf"
                  type="text"
                  inputMode="numeric"
                  spellCheck={false}
                  autoComplete="off"
                  required
                  disabled={salvando}
                  value={cpf}
                  onChange={(e) => setCpf(formatarCPF(e.target.value))}
                  placeholder="000.000.000-00"
                  className={`${inputClass} pl-10 font-mono tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="cad-atleta-nasc" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Data de Nascimento *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="cad-atleta-nasc"
                  name="dataNascimento"
                  type="date"
                  autoComplete="bday"
                  required
                  disabled={salvando}
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className={`${inputClass} pl-10 tabular-nums`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cad-atleta-peso" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Peso Atual (kg) *
              </label>
              <div className="relative">
                <Scale className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="cad-atleta-peso"
                  name="peso"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="30"
                  max="150"
                  required
                  disabled={salvando}
                  value={peso}
                  onChange={(e) => handlePesoChange(e.target.value)}
                  placeholder="Ex: 63.0"
                  className={`${inputClass} pl-10 tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="cad-atleta-categoria" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Categoria de Peso *
              </label>
              <select
                id="cad-atleta-categoria"
                name="categoria"
                disabled={salvando}
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className={inputClass}
              >
                {CATEGORIAS_OFICIAIS.map((cat) => (
                  <option key={cat.nome} value={cat.nome}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={isAdmin ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
            <div>
              <label htmlFor="cad-atleta-graduacao" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Graduação Inicial (Kruang) *
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <select
                  id="cad-atleta-graduacao"
                  name="graduacao"
                  disabled={salvando}
                  value={graduacao}
                  onChange={(e) => setGraduacao(e.target.value)}
                  className={`${inputClass} pl-10`}
                >
                  {CORES_KRUANG.map((cor) => (
                    <option key={cor} value={cor}>
                      {cor}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isAdmin && (
              <div>
                <label htmlFor="cad-atleta-academia" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Academia Vinculada
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                  <select
                    id="cad-atleta-academia"
                    name="academiaId"
                    disabled={salvando || carregandoVinculo}
                    value={academiaId}
                    onChange={(e) => setAcademiaId(e.target.value)}
                    className={`${inputClass} pl-10`}
                  >
                    <option value="">-- Atleta Independente --</option>
                    {academias.map((ac) => (
                      <option key={ac.id} value={ac.id}>
                        {ac.nome} ({ac.cidade})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cad-atleta-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                E-mail de Acesso *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="cad-atleta-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  disabled={salvando}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="atleta@academia.com"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="cad-atleta-senha" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Senha Inicial (mín. 6 caracteres) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="cad-atleta-senha"
                  name="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={salvando}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••"
                  className={`${inputClass} pl-10 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((prev) => !prev)}
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue rounded-r-lg"
                >
                  {mostrarSenha ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>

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
              disabled={salvando || (!isAdmin && carregandoVinculo)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-fmt-red hover:bg-fmt-red-hover text-white font-heading font-bold text-xs shadow-sm transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-red focus-visible:ring-offset-1"
            >
              {salvando ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Cadastrando Atleta…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Cadastrar Atleta na Equipe</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
