import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// bloqueia rotas privadas se não tiver logado
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p style={{ padding: 24 }}>Carregando...</p>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

// impede quem já tá logado de ver login/cadastro
export function PublicRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <p style={{ padding: 24 }}>Carregando...</p>;

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}