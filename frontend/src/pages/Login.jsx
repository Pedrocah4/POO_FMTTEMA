import { useState } from 'react';
import { useNavigate, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FmttemaLogo from '../components/FmttemaLogo';
import { Lock, Mail, Eye, EyeOff, AlertCircle, Loader2, Sparkles, Shield, ArrowLeft, UserCheck, CheckCircle2, UserPlus } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Mensagem de sucesso via redirecionamento de cadastro (/cadastrar)
  const params = new URLSearchParams(location.search);
  const cadastradoComSucesso = params.get('sucesso') === 'cadastro_pendente' || Boolean(location.state?.mensagemSucesso);
  const mensagemSucesso = location.state?.mensagemSucesso || 
    'Cadastro recebido com sucesso! Sua conta foi criada com status PENDENTE_APROVACAO e será liberada após homologação da diretoria da FMTTEMA.';

  // Se já estiver logado, redireciona diretamente para o dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !senha.trim()) {
      setErrorMessage('Por favor, informe seu e-mail e senha.');
      return;
    }

    setLoading(true);

    try {
      await login(email.trim(), senha);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.response?.status === 401) {
        setErrorMessage('Credenciais inválidas: e-mail ou senha incorretos. Por favor, tente novamente.');
      } else if (!err.response) {
        setErrorMessage('Não foi possível conectar ao servidor. Verifique se o backend está iniciado na porta 8080.');
      } else {
        setErrorMessage(err.response?.data?.mensagem || 'Ocorreu um erro ao processar o login. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const preencherCredencial = (emailExemplo, senhaExemplo) => {
    setEmail(emailExemplo);
    setSenha(senhaExemplo);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-fmt-light text-fmt-dark antialiased">
      {/* Faixa Superior Institucional (Bandeira do Maranhão - Azul e Vermelho) */}
      <div className="h-2 w-full bg-fmt-blue border-b-2 border-fmt-red"></div>

      {/* Conteúdo Central */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <div className="w-full max-w-md">
          
          {/* Card Institucional */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-10 transition-all text-left">
            
            {/* Cabeçalho com Escudo Oficial */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="mb-4">
                <FmttemaLogo size="xl" showText={false} />
              </div>
              
              <h1 className="font-heading font-extrabold text-2xl text-fmt-blue tracking-tight">
                FMTTEMA
              </h1>
              <p className="text-xs uppercase font-bold tracking-wider text-fmt-red mt-1">
                Federação de Muaythai Tradicional - MA
              </p>
              <div className="flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                <Shield className="w-3.5 h-3.5 text-fmt-blue" />
                <span>Portal Oficial de Gestão Esportiva</span>
              </div>
            </div>

            {/* Alerta de Sucesso no Auto-Cadastro (Redirecionado de /cadastrar) */}
            {cadastradoComSucesso && (
              <div 
                role="status"
                className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm flex items-start gap-3 animate-fade-in shadow-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">
                  <strong className="block font-heading font-bold text-emerald-800 mb-0.5">
                    Solicitação Registrada!
                  </strong>
                  {mensagemSucesso}
                </div>
              </div>
            )}

            {/* Mensagem de Erro 401 ou Conexão */}
            {errorMessage && (
              <div 
                role="alert" 
                className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-3 animate-fade-in"
              >
                <AlertCircle className="w-5 h-5 text-fmt-red shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">
                  {errorMessage}
                </div>
              </div>
            )}

            {/* Formulário de Autenticação */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  E-mail Institucional
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <input
                    id="email-input"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@fmttema.com"
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-fmt-dark placeholder-slate-400 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue focus-visible:border-transparent transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="senha-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Senha de Acesso
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <input
                    id="senha-input"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="••••••••"
                    disabled={loading}
                    className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-fmt-dark placeholder-slate-400 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue focus-visible:border-transparent transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer rounded-r-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {/* Botão de Login no Vermelho Oficial com Spinner */}
              <button
                id="btn-login"
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3 px-4 bg-fmt-red hover:bg-fmt-red-hover text-white font-heading font-bold text-sm rounded-lg shadow-sm active:scale-[0.99] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-red focus-visible:ring-offset-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Autenticando…</span>
                  </>
                ) : (
                  <span>Entrar no Sistema</span>
                )}
              </button>

              {/* Link de Auto-Cadastro Público (US01) */}
              <div className="pt-2 text-center">
                <p className="text-xs text-slate-500 mb-2">
                  Ainda não possui credencial homologada na FMTTEMA?
                </p>
                <Link
                  to="/cadastrar"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-fmt-blue font-heading font-bold text-xs border border-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue"
                >
                  <UserPlus className="w-4 h-4 text-fmt-red" aria-hidden="true" />
                  <span>Solicitar Auto-Cadastro (Atleta ou Academia)</span>
                </Link>
              </div>
            </form>

            {/* Acesso rápido para testes de perfil e retorno à vitrine */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-3 text-center">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                  Acesso rápido para testes (demonstração):
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => preencherCredencial('admin@fmttema.com', 'admin123')}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => preencherCredencial('treinador@fmttema.com', '123456')}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    Treinador
                  </button>
                  <button
                    type="button"
                    onClick={() => preencherCredencial('atleta@fmttema.com', '123456')}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    Atleta
                  </button>
                  <button
                    type="button"
                    onClick={() => preencherCredencial('arbitro@fmttema.com', '123456')}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    Árbitro
                  </button>
                  <button
                    type="button"
                    onClick={() => preencherCredencial('academia@fmttema.com', '123456')}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    Academia
                  </button>
                </div>
              </div>

              <Link
                to="/"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-heading font-semibold text-slate-600 hover:text-fmt-blue transition-colors px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para a Página Inicial</span>
              </Link>
            </div>
          </div>

          {/* Subtítulo institucional */}
          <p className="mt-4 text-center text-xs text-slate-500">
            Acesso restrito para atletas, treinadores, árbitros e administradores homologados.
          </p>
        </div>
      </div>

      {/* Rodapé Oficial da página de login */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        Federação de Muaythai Tradicional do Estado do Maranhão &bull; CNPJ 25.194.198/0001-** &bull; 2026
      </footer>
    </div>
  );
}
