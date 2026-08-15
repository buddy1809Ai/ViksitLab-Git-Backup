import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUserStr = localStorage.getItem('viksit_user');
    if (storedUserStr) {
      try {
        const storedUser = JSON.parse(storedUserStr);
        setUser(storedUser);
        if (storedUser.token) {
          localStorage.setItem('viksit_token', storedUser.token);
          localStorage.setItem('token', storedUser.token);
        }
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
    setLoading(false);
  }, []);

  const login = (email, password, role = 'student', token = null) => {
    const userToken = token || localStorage.getItem('viksit_token') || localStorage.getItem('token') || 'dev_jwt_token_auth';
    const userObj = { id: 1, name: email.split('@')[0], email, role, token: userToken };
    setUser(userObj);
    localStorage.setItem('viksit_user', JSON.stringify(userObj));
    localStorage.setItem('viksit_token', userToken);
    localStorage.setItem('token', userToken);
    return userObj;
  };

  const signup = (name, email, password, role, token = null) => {
    const userToken = token || localStorage.getItem('viksit_token') || localStorage.getItem('token') || 'dev_jwt_token_auth';
    const userObj = { id: Date.now(), name, email, role, token: userToken };
    setUser(userObj);
    localStorage.setItem('viksit_user', JSON.stringify(userObj));
    localStorage.setItem('viksit_token', userToken);
    localStorage.setItem('token', userToken);
    return userObj;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('viksit_user');
    localStorage.removeItem('viksit_token');
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
