import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // On mount, check if there's a token already saved
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    setIsAdmin(!!token);
    setLoading(false);
  }, []);

  function login(token) {
    localStorage.setItem('adminToken', token);
    setIsAdmin(true);
  }

  function logout() {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
  }

  return (
    <AuthContext.Provider value={{ isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
