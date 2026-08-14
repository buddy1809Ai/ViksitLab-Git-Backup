import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('viksit_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (email, password, role = 'student') => {
    const mockUser = { id: 1, name: email.split('@')[0], email, role };
    setUser(mockUser);
    localStorage.setItem('viksit_user', JSON.stringify(mockUser));
    return mockUser;
  };

  const signup = (name, email, password, role) => {
    const mockUser = { id: Date.now(), name, email, role };
    setUser(mockUser);
    localStorage.setItem('viksit_user', JSON.stringify(mockUser));
    return mockUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('viksit_user');
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
