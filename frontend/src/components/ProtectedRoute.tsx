import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import type { ReactNode } from 'react';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { authState, initialized } = useContext(AuthContext);

  if (!initialized) {
    return null;
  }

  if (!authState.currentUser) {
    return <Navigate to="/" replace />;
  }

  return children;
}