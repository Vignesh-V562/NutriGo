import { createContext, useContext, useEffect, useState } from 'react';
import api, { setAccessToken, setUnauthorizedCallback } from '../../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [profileCompleted, setProfileCompleted] = useState(() =>
    localStorage.getItem('profileCompleted') === 'true'
  );
  const [loading, setLoading] = useState(true);

  // Set up auth invalidation hook
  useEffect(() => {
    setUnauthorizedCallback(() => {
      setCurrentUser(null);
      setProfileCompleted(false);
      localStorage.removeItem('profileCompleted');
    });
  }, []);

  // Check login status on refresh/mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const res = await api.post('/auth/refresh');
        if (res.data.success) {
          setAccessToken(res.data.accessToken);
          setCurrentUser(res.data.data.user);
        }
      } catch (err) {
        console.log('No existing session found.');
        setCurrentUser(null);
        setAccessToken('');
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const signUpWithEmail = async (email, password) => {
    try {
      const res = await api.post('/auth/signup', { email, password });
      if (res.data.success) {
        setAccessToken(res.data.accessToken);
        setCurrentUser(res.data.data.user);
        setProfileCompleted(false);
        localStorage.removeItem('profileCompleted');
        return res.data.data.user;
      }
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to sign up.');
    }
  };

  const logInWithEmail = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        setAccessToken(res.data.accessToken);
        setCurrentUser(res.data.data.user);
        
        // Check if user completed their profile (non-placeholder fields)
        const isCompleted = res.data.data.user.name && 
                            res.data.data.user.name !== res.data.data.user.email.split('@')[0] && 
                            res.data.data.user.phone !== '0000000000';
        setProfileCompleted(isCompleted);
        localStorage.setItem('profileCompleted', isCompleted ? 'true' : 'false');
        return res.data.data.user;
      }
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to log in.');
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error on server:', err);
    } finally {
      setCurrentUser(null);
      setAccessToken('');
      setProfileCompleted(false);
      localStorage.removeItem('profileCompleted');
    }
  };

  const refreshUser = async () => {
    if (currentUser?.email) {
      try {
        const res = await api.get(`/users/get-user-type?email=${currentUser.email}`);
        if (res.data?.user) {
          setCurrentUser(res.data.user);
          const isCompleted = res.data.user.name && 
                              res.data.user.name !== res.data.user.email.split('@')[0] && 
                              res.data.user.phone !== '0000000000';
          setProfileCompleted(isCompleted);
          localStorage.setItem('profileCompleted', isCompleted ? 'true' : 'false');
        }
      } catch (err) {
        console.error('Failed to refresh user profile data from DB:', err);
      }
    }
  };

  const completeProfile = () => {
    setProfileCompleted(true);
    localStorage.setItem('profileCompleted', 'true');
    refreshUser();
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        profileCompleted,
        signUpWithEmail,
        logInWithEmail,
        logout,
        loading,
        completeProfile,
        refreshUser
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
