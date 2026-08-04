import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Sparkles } from 'lucide-react';

function FullScreenLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center animate-pulse-slow shadow-glow">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading NovaAI…</p>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenLoader />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <FullScreenLoader />;

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

PublicOnlyRoute.propTypes = {
  children: PropTypes.node.isRequired,
};
