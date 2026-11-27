import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center space-y-4">
        <h2 className="text-3xl font-serif text-gray-900">403 — Access Denied</h2>
        <p className="text-gray-500 font-light">
          Your account has the <strong className="text-gray-800">user</strong> role. Only{' '}
          <strong className="text-gray-800">admin</strong> accounts can access this page.
        </p>
      </div>
    );
  }

  return children;
}