import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import FmttemaLogo from '../components/FmttemaLogo';
import api from '../services/api';
import { CORES_KRUANG } from '../components/ModalEditarCartel';
import {
  User,
  Building2,
  ShieldAlert,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Phone,
  CreditCard,
  MapPin,
  Calendar,
  Award,
  Scale,
  Lock
} from 'lucide-react';

const CATEGORIAS_PESO = [
  'Peso-Mosca (Até 51.0 kg)',
  'Peso-Galo (Até 54.0 kg)',
  'Peso-Pena (Até 57.0 kg)',
  'Peso-Leve (Até 63.5 kg)',
  'Peso-Meio-Médio (Até 71.0 kg)',
  'Peso-Médio (Até 75.0 kg)',
  'Peso-Meio-Pesado (Até 81.0 kg)',
  'Peso-Pesado (Até 91.0 kg)',
  'Peso-Super-Pesado (Acima de 91.0 kg)'
];

function formatarCPF(valor) {
  const apenasNumeros = valor.replace(/\D/g, '').slice(0, 11);
  return apenasNumeros
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatarTelefone(valor) {
  const apenasNumeros = valor.replace(/\D/g, '').slice(0, 11);
  if (apenasNumeros.length <= 10) {
    return apenasNumeros
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  }
  return apenasNumeros
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2');
}

export default function CadastroPublico() {
  const navigate = useNavigate();
  const [tipoCadastro, setTipoCadastro] = useState('ATLETA'); // 'ATLETA' | 'ACADEMIA'
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(null);
  const [academias, setAcademias] = useState([]);

  const [formAtleta, setFormAtleta] = useState({
    nome: '',
    apelido: '',
    cpf: '',
    dataNascimento: '',
    peso: '',
    categoria: 'Peso-Leve',
    graduacao: 'Branco',
    academiaId: '',
    email: '',
    senha: '',
    confirmaSenha: ''
  });

  const [formAcademia, setFormAcademia] = useState({
    nome: '',
    responsavel: '',
    telefone: '',
    cidade: 'São Luís - MA',
    email: '',
    senha: '',
    confirmaSenha: ''
  });

  useEffect(() => {
    api.get('/api/academias')
      .then(res => setAcademias(res.data || []))
      .catch(() => setAcademias([]));
  }, []);

  const handleChangeAtleta = (campo, valor) => {
    if (campo === 'cpf') {
      valor = formatarCPF(valor);
    }
    setFormAtleta(prev => ({ ...prev, [campo]: valor }));
  };

  const handleChangeAcademia = (campo, valor) => {
    if (campo === 'telefone') {
      valor = formatarTelefone(valor);
    }
    setFormAcademia(prev => ({ ...prev, [campo]: valor }));
  };

  const handleSubmitAtleta = async (e) => {
    e.preventDefault();
    setErro(null);

    if (formAtleta.senha !== formAtleta.confirmaSenha) {
      setErro('A confirmação de senha não confere.');
      return;
    }
    if (formAtleta.senha.length < 6) {
      setErro('A senha deve conter no mínimo 6 caracteres.');
      return;
    }
    const pesoNum = parseFloat(formAtleta.peso);
    if (isNaN(pesoNum) || pesoNum <= 0) {
      setErro('Informe um peso válido maior que zero.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nome: formAtleta.nome.trim(),
        apelido: formAtleta.apelido.trim() || null,
        cpf: formAtleta.cpf.trim(),
        dataNascimento: formAtleta.dataNascimento,
        peso: pesoNum,
        categoria: formAtleta.categoria,
        graduacao: formAtleta.graduacao,
        academiaId: formAtleta.academiaId ? Number(formAtleta.academiaId) : null,
        email: formAtleta.email.trim(),
        senha: formAtleta.senha
      };

      await api.post('/api/atletas', payload);
      navigate('/login?sucesso=cadastro_pendente', {
        state: {
          mensagemSucesso: 'Cadastro recebido com sucesso! Sua solicitação está sob análise de homologação (status PENDENTE_APROVACAO).'
        }
      });
    } catch (err) {
      const msg = err.response?.data?.mensagem || err.response?.data?.erro || 'Erro ao realizar cadastro do atleta.';
      setErro(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAcademia = async (e) => {
    e.preventDefault();
    setErro(null);

    if (formAcademia.senha !== formAcademia.confirmaSenha) {
      setErro('A confirmação de senha não confere.');
      return;
    }
    if (formAcademia.senha.length < 6) {
      setErro('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nome: formAcademia.nome.trim(),
        responsavel: formAcademia.responsavel.trim(),
        telefone: formAcademia.telefone.trim(),
        cidade: formAcademia.cidade.trim(),
        email: formAcademia.email.trim(),
        senha: formAcademia.senha
      };

      await api.post('/api/academias', payload);
      navigate('/login?sucesso=cadastro_pendente', {
        state: {
          mensagemSucesso: 'Cadastro da agremiação recebido com sucesso! Aguarde a homologação da FMTTEMA (status PENDENTE_APROVACAO).'
        }
      });
    } catch (err) {
      const msg = err.response?.data?.mensagem || err.response?.data?.erro || 'Erro ao realizar cadastro da academia.';
      setErro(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputBaseClass =
    'w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-fmt-dark placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue focus-visible:border-transparent transition-colors disabled:bg-slate-100';

  return (
    <div className="min-h-screen bg-fmt-light text-fmt-dark flex flex-col justify-between font-sans antialiased">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-fmt-blue focus:font-bold focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      {/* Cabeçalho Institucional */}
      <header className="bg-fmt-blue text-white shadow-md border-b-4 border-fmt-red sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            title="Voltar à Página Inicial"
          >
            <FmttemaLogo size="md" light={true} />
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-heading font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Página Inicial</span>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-heading font-bold text-white bg-fmt-red hover:bg-fmt-red-hover shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Já é filiado? Entrar</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Card Central */}
      <main id="conteudo-principal" className="max-w-2xl mx-auto w-full px-4 sm:px-6 my-8 sm:my-10 flex-1">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm text-left">
          {/* Título e Apresentação */}
          <div className="text-center mb-8">
            <p className="text-[11px] font-heading font-extrabold uppercase tracking-wider text-fmt-red mb-1.5">
              Filiação Oficial FMTTEMA
            </p>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-fmt-blue tracking-tight">
              Solicitação de Cadastro Público
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-lg mx-auto leading-relaxed">
              Preencha os dados oficiais para requerer a sua filiação na Federação de Muaythai Tradicional do Estado do Maranhão.
            </p>
          </div>

          {/* Aviso Obrigatório do Grupo: PENDENTE_APROVACAO */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-7 text-amber-900 text-xs leading-relaxed flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="block font-heading font-bold text-amber-900 uppercase tracking-wide text-[11px] mb-0.5">
                Regulamento Oficial FMTTEMA
              </strong>
              Todo novo cadastro inicia automaticamente com o status{' '}
              <span className="font-mono bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold border border-amber-300">
                PENDENTE_APROVACAO
              </span>
              . Seu acesso completo ao portal esportivo será liberado após a validação cadastral da Diretoria da Federação.
            </div>
          </div>

          {/* Abas de Escolha de Perfil */}
          <div
            role="tablist"
            aria-label="Tipo de filiação"
            className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-xl border border-slate-200 mb-7"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tipoCadastro === 'ATLETA'}
              onClick={() => {
                setTipoCadastro('ATLETA');
                setErro(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-heading font-bold text-xs sm:text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue ${
                tipoCadastro === 'ATLETA'
                  ? 'bg-fmt-red text-white shadow-sm'
                  : 'text-slate-600 hover:text-fmt-dark hover:bg-white/70'
              }`}
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>Atleta Individual</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tipoCadastro === 'ACADEMIA'}
              onClick={() => {
                setTipoCadastro('ACADEMIA');
                setErro(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-heading font-bold text-xs sm:text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue ${
                tipoCadastro === 'ACADEMIA'
                  ? 'bg-fmt-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-fmt-dark hover:bg-white/70'
              }`}
            >
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Academia / Agremiação</span>
            </button>
          </div>

          {/* Banner de Erro */}
          {erro && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3 text-red-800 text-xs sm:text-sm animate-fade-in"
            >
              <AlertCircle className="w-5 h-5 text-fmt-red shrink-0" aria-hidden="true" />
              <span>{erro}</span>
            </div>
          )}

          {/* FORMULÁRIO 1: ATLETA */}
          {tipoCadastro === 'ATLETA' && (
            <form onSubmit={handleSubmitAtleta} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="atleta-nome" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nome Completo *
                  </label>
                  <input
                    id="atleta-nome"
                    name="nome"
                    type="text"
                    required
                    autoComplete="name"
                    value={formAtleta.nome}
                    onChange={(e) => handleChangeAtleta('nome', e.target.value)}
                    placeholder="Ex: Lucas Oliveira…"
                    disabled={loading}
                    className={inputBaseClass}
                  />
                </div>

                <div>
                  <label htmlFor="atleta-apelido" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Apelido de Luta (Opcional)
                  </label>
                  <input
                    id="atleta-apelido"
                    name="apelido"
                    type="text"
                    autoComplete="nickname"
                    value={formAtleta.apelido}
                    onChange={(e) => handleChangeAtleta('apelido', e.target.value)}
                    placeholder="Ex: Pitbull / Demolidor…"
                    disabled={loading}
                    className={inputBaseClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="atleta-cpf" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    CPF *
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="atleta-cpf"
                      name="cpf"
                      type="text"
                      inputMode="numeric"
                      spellCheck={false}
                      autoComplete="off"
                      required
                      value={formAtleta.cpf}
                      onChange={(e) => handleChangeAtleta('cpf', e.target.value)}
                      placeholder="000.000.000-00"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10 font-mono tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="atleta-nascimento" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Data de Nascimento *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="atleta-nascimento"
                      name="dataNascimento"
                      type="date"
                      autoComplete="bday"
                      required
                      value={formAtleta.dataNascimento}
                      onChange={(e) => handleChangeAtleta('dataNascimento', e.target.value)}
                      disabled={loading}
                      className={`${inputBaseClass} pl-10 tabular-nums`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="atleta-peso" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Peso Atual (kg) *
                  </label>
                  <div className="relative">
                    <Scale className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="atleta-peso"
                      name="peso"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min="30"
                      max="150"
                      required
                      value={formAtleta.peso}
                      onChange={(e) => handleChangeAtleta('peso', e.target.value)}
                      placeholder="Ex: 68.5"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10 tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="atleta-categoria" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Categoria Oficial de Peso *
                  </label>
                  <select
                    id="atleta-categoria"
                    name="categoria"
                    value={formAtleta.categoria}
                    onChange={(e) => handleChangeAtleta('categoria', e.target.value)}
                    disabled={loading}
                    className={inputBaseClass}
                  >
                    {CATEGORIAS_PESO.map(cat => (
                      <option key={cat} value={cat.split(' ')[0]}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="atleta-graduacao" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Graduação Inicial (Kruang) *
                  </label>
                  <div className="relative">
                    <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <select
                      id="atleta-graduacao"
                      name="graduacao"
                      value={formAtleta.graduacao}
                      onChange={(e) => handleChangeAtleta('graduacao', e.target.value)}
                      disabled={loading}
                      className={`${inputBaseClass} pl-10`}
                    >
                      {CORES_KRUANG.map(cor => (
                        <option key={cor} value={cor}>
                          {cor}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="atleta-academia" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Academia de Origem
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <select
                      id="atleta-academia"
                      name="academiaId"
                      value={formAtleta.academiaId}
                      onChange={(e) => handleChangeAtleta('academiaId', e.target.value)}
                      disabled={loading}
                      className={`${inputBaseClass} pl-10`}
                    >
                      <option value="">
                        -- Atleta Independente / Não listada --
                      </option>
                      {academias.map(ac => (
                        <option key={ac.id} value={ac.id}>
                          {ac.nome} ({ac.cidade})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="atleta-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  E-mail de Login *
                </label>
                <input
                  id="atleta-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={formAtleta.email}
                  onChange={(e) => handleChangeAtleta('email', e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  disabled={loading}
                  className={inputBaseClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="atleta-senha" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Senha (mínimo 6 dígitos) *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="atleta-senha"
                      name="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={formAtleta.senha}
                      onChange={(e) => handleChangeAtleta('senha', e.target.value)}
                      placeholder="••••••"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10 pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha(prev => !prev)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue rounded-r-lg"
                    >
                      {mostrarSenha ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="atleta-confirma-senha" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Confirmar Senha *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="atleta-confirma-senha"
                      name="confirmaSenha"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={formAtleta.confirmaSenha}
                      onChange={(e) => handleChangeAtleta('confirmaSenha', e.target.value)}
                      placeholder="••••••"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10`}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 px-4 rounded-lg bg-fmt-red hover:bg-fmt-red-hover text-white font-heading font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-red focus-visible:ring-offset-1"
              >
                <span>{loading ? 'Enviando cadastro…' : 'Concluir Cadastro de Atleta'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* FORMULÁRIO 2: ACADEMIA */}
          {tipoCadastro === 'ACADEMIA' && (
            <form onSubmit={handleSubmitAcademia} className="space-y-4">
              <div>
                <label htmlFor="academia-nome" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Nome da Academia / Centro de Treinamento *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                  <input
                    id="academia-nome"
                    name="nome"
                    type="text"
                    autoComplete="organization"
                    required
                    value={formAcademia.nome}
                    onChange={(e) => handleChangeAcademia('nome', e.target.value)}
                    placeholder="Ex: CT Ilha Fight Muaythai…"
                    disabled={loading}
                    className={`${inputBaseClass} pl-10`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="academia-responsavel" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Mestre / Kru Responsável *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="academia-responsavel"
                      name="responsavel"
                      type="text"
                      autoComplete="name"
                      required
                      value={formAcademia.responsavel}
                      onChange={(e) => handleChangeAcademia('responsavel', e.target.value)}
                      placeholder="Ex: Kru Marcos Silva…"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="academia-telefone" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Telefone / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="academia-telefone"
                      name="telefone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      required
                      value={formAcademia.telefone}
                      onChange={(e) => handleChangeAcademia('telefone', e.target.value)}
                      placeholder="(98) 98888-7777"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10 font-mono tabular-nums`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="academia-cidade" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Cidade / Polo Regional *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="academia-cidade"
                      name="cidade"
                      type="text"
                      autoComplete="address-level2"
                      required
                      value={formAcademia.cidade}
                      onChange={(e) => handleChangeAcademia('cidade', e.target.value)}
                      placeholder="Ex: São Luís - MA"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="academia-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    E-mail Institucional *
                  </label>
                  <input
                    id="academia-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    value={formAcademia.email}
                    onChange={(e) => handleChangeAcademia('email', e.target.value)}
                    placeholder="contato@ctilhafight.com"
                    disabled={loading}
                    className={inputBaseClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="academia-senha" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Senha de Acesso (mínimo 6 dígitos) *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="academia-senha"
                      name="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={formAcademia.senha}
                      onChange={(e) => handleChangeAcademia('senha', e.target.value)}
                      placeholder="••••••"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10 pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha(prev => !prev)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue rounded-r-lg"
                    >
                      {mostrarSenha ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="academia-confirma-senha" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Confirmar Senha *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" aria-hidden="true" />
                    <input
                      id="academia-confirma-senha"
                      name="confirmaSenha"
                      type={mostrarSenha ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={formAcademia.confirmaSenha}
                      onChange={(e) => handleChangeAcademia('confirmaSenha', e.target.value)}
                      placeholder="••••••"
                      disabled={loading}
                      className={`${inputBaseClass} pl-10`}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 px-4 rounded-lg bg-fmt-blue hover:bg-fmt-blue-hover text-white font-heading font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue focus-visible:ring-offset-1"
              >
                <span>{loading ? 'Enviando cadastro…' : 'Concluir Cadastro da Academia'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Rodapé Interno do Card */}
          <div className="mt-8 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
            Dúvidas com seu credenciamento? Contate a secretaria estadual:{' '}
            <span className="text-fmt-blue font-semibold">fmttema.org@outlook.com</span>
          </div>
        </div>
      </main>

      {/* Rodapé da Página */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        Federação de Muaythai Tradicional do Estado do Maranhão &bull; CNPJ 25.194.198/0001-** &bull; 2026
      </footer>
    </div>
  );
}
