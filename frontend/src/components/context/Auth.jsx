import { createContext, useContext, useState } from "react";
import { setToken } from "../common/Config";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const raw = localStorage.getItem('userInfoLms');
  const [user, setUser] = useState(raw ? JSON.parse(raw) : null);

  const login = (data) => {
    localStorage.setItem('userInfoLms', JSON.stringify(data));
    setToken(data.token);
    setUser(data);
  };

  const logout = () => {
    localStorage.removeItem('userInfoLms');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);