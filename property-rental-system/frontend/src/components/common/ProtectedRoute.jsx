import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function ProtectedRoute({ children, role }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.activeRole !== role) {
    return <Navigate to={user?.activeRole === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard'} replace />;
  }
  return children;
}

export default ProtectedRoute;
