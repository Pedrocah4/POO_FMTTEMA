import { Component } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import CadastroPublico from './pages/CadastroPublico';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import RankingPublico from './pages/RankingPublico';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary capturou erro:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-fmt-light text-fmt-dark flex flex-col justify-between">
          <div className="h-2 w-full bg-fmt-blue border-b-2 border-fmt-red" />
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-fmt-red-light text-fmt-red flex items-center justify-center mx-auto mb-4 border border-red-200">
                <AlertTriangle className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-heading font-extrabold text-lg text-fmt-blue mb-2">
                Ops! Ocorreu uma inconsistência
              </h2>
              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                O sistema detectou uma falha temporária ao renderizar este módulo.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-fmt-red text-white text-xs font-bold hover:bg-fmt-red-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-red"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Recarregar Página</span>
                </button>
                <a
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-fmt-blue border border-slate-300 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fmt-blue"
                >
                  Painel Principal
                </a>
              </div>
            </div>
          </div>
          <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
            Federação de Muaythai Tradicional do Estado do Maranhão &bull; FMTTEMA
          </footer>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Rotas públicas da Vitrine Oficial */}
            <Route path="/" element={<Home />} />
            <Route path="/eventos" element={<Home />} />
            <Route path="/ranking" element={<RankingPublico />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastrar" element={<CadastroPublico />} />

            {/* Rotas protegidas pela Guarda de Rotas (PrivateRoute) */}
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/:modulo" element={<Dashboard />} />
              <Route path="/chaves" element={<Navigate to="/dashboard/torneios" replace />} />
            </Route>

            {/* Rota coringa - redireciona para a Home principal */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
