import { createContext, useContext, useState } from 'react';
import { Navigate } from 'react-router-dom';
 
export const AdminAuthContext = createContext();
 
export const AdminAuthProvider = ({ children }) => {
  const stored = localStorage.getItem('adminInfoLms');
  const [admin, setAdmin] = useState(stored ? JSON.parse(stored) : null);
 
  const login = (data) => {
    localStorage.setItem('adminInfoLms', JSON.stringify(data));
    setAdmin(data);
  };
 
  const logout = () => {
    localStorage.removeItem('adminInfoLms');
    setAdmin(null);
  };
 
  return (
    <AdminAuthContext.Provider value={{ admin, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
 
export const useAdminAuth = () => useContext(AdminAuthContext);
 
export const RequireAdminAuth = ({ children }) => {
  const { admin } = useAdminAuth();
  if (!admin || admin.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};
 