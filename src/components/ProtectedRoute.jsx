// src/components/ProtectedRoute.jsx
// ----------------------------------------------------------------------------
// Wrap any route that requires admin authentication. While loading we show
// a spinner; if not logged in we redirect to /login.
// ----------------------------------------------------------------------------
import { Navigate, useLocation } from 'react-router-dom';
import Loader from './Loader.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute({ children }) {
  const { isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader fullPage label="Checking access…" />;

  if (!isAdmin) {
    // Send them to login, remembering where they were trying to go.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
