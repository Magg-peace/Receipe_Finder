import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('currentUser');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (email, password) => {
    // This is a mock login. In a real app, you'd validate credentials.
    const user = { 
      email, 
      displayName: email.split('@')[0],
      // Re-create a user object similar to what might have been used before
      id: `user_${new Date().getTime()}` 
    };
    localStorage.setItem('currentUser', JSON.stringify(user));
    setCurrentUser(user);
    toast.success('Welcome back!');
  };

  const signup = (email, password, displayName, additionalData = {}) => {
    // This is a mock signup.
    const user = { 
      email, 
      displayName: displayName || email.split('@')[0],
      id: `user_${new Date().getTime()}`,
      ...additionalData
    };
    
    // Save user
    localStorage.setItem('currentUser', JSON.stringify(user));
    setCurrentUser(user);
    
    // Save to userProfile for theme purposes
    const userProfile = {
      displayName: user.displayName,
      email: user.email,
      ageGroup: additionalData.ageGroup || 'adult',
      age: additionalData.age,
      ...additionalData
    };
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
    
    toast.success('Account created successfully!');
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    toast.info('You have been logged out.');
  };

  const value = {
    currentUser,
    loading,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
