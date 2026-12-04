import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-fmt-light text-fmt-dark flex flex-col justify-between">
        <div className="h-2 w-full bg-fmt-blue border-b-2 border-fmt-red" />
        <div className="flex-1 flex items-center justify-center p-6">
          <div role="status" aria-live="polite" className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-fmt-blue border-t-fmt-red rounded-full animate-spin" aria-hidden="true" />
            <span className="text-slate-600 text-sm font-medium">Carregando autenticação…</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
