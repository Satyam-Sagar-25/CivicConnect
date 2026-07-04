import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-civic-bg flex flex-col items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-500 text-sm mt-4 font-medium animate-pulse">Loading profile...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login, storing the current location for redirect back
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect unauthorized roles back to general dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
