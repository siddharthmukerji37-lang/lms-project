import { createContext, useContext, useState } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const raw = localStorage.getItem('userInfoLms');
  const [user, setUser] = useState(raw ? JSON.parse(raw) : null);

  const login = (data) => {
    localStorage.setItem('userInfoLms', JSON.stringify(data));
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem('userInfoLms');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);