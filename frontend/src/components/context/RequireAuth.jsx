import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/Auth';

export const RequireAuth = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/account/login" replace />;
  return children;
};

// Only teachers (and admins) can access course creation/management
export const RequireTeacher = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/account/login" replace />;
  if (user.role !== 'teacher' && user.role !== 'admin') {
    return <Navigate to="/account/dashboard" replace />;
  }
  return children;
};