import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <LoadingSpinner label="Checking your session" fullScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  const role = String(user?.role || '').toLowerCase();
  if (roles?.length && !roles.some((item) => item.toLowerCase() === role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
