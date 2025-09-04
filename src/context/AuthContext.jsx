import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Mock JWT token generation
const generateMockToken = (username) => {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(JSON.stringify({
    username,
    userId: Math.random().toString(36).substr(2, 9),
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24), // 24 hours
    iat: Math.floor(Date.now() / 1000)
  }));
  return `${header}.${payload}.mock-signature-${Date.now()}`;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        // Simple base64 decode for mock token
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 > Date.now()) {
          setUser(payload);
        } else {
          localStorage.removeItem('authToken');
        }
      } catch (error) {
        localStorage.removeItem('authToken');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    // Define valid demo credentials
    const validCredentials = [
      { username: 'admin', password: 'password' },
      { username: 'user', password: 'admin' },
      { username: 'demo', password: 'demo' }
    ];

    // Simulate API delay for realistic experience
    await new Promise(resolve => setTimeout(resolve, 800));

    // Check if credentials match any valid combination
    const isValidUser = validCredentials.some(
      cred => cred.username === username && cred.password === password
    );

    if (isValidUser) {
      const token = generateMockToken(username);
      localStorage.setItem('authToken', token);
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser(payload);
      return { success: true, token };
    }

    // Throw error for invalid credentials
    throw new Error('Invalid username or password');
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};
