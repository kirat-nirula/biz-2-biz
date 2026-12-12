import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext({});
const DEMO_FLAG_KEY = 'biz2biz_demo_mode';

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(() => {
    try {
      return sessionStorage.getItem(DEMO_FLAG_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState(true);

  const applyAuthData = useCallback((data, demoFlag = null) => {
    setUser(data.user);
    setProfile(data.profile);
    setSession({ user: data.user, profile: data.profile });
    if (demoFlag !== null) {
      setIsDemoMode(demoFlag);
      try {
        if (demoFlag) sessionStorage.setItem(DEMO_FLAG_KEY, 'true');
        else sessionStorage.removeItem(DEMO_FLAG_KEY);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const clearAuthData = useCallback(() => {
    setUser(null);
    setProfile(null);
    setSession(null);
    setIsDemoMode(false);
    try {
      sessionStorage.removeItem(DEMO_FLAG_KEY);
      // Clean up any legacy token from earlier versions
      localStorage.removeItem('biz2biz_access_token');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      try {
        // Authenticate strictly via HttpOnly cookie — never localStorage
        const data = await api.get('/auth/me');
        if (mounted && data?.user) {
          applyAuthData(data);
        }
      } catch {
        try {
          const refreshed = await api.post('/auth/refresh');
          if (mounted && refreshed?.user) {
            applyAuthData(refreshed);
          }
        } catch {
          if (mounted) clearAuthData();
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    restoreSession();
    return () => {
      mounted = false;
    };
  }, [applyAuthData, clearAuthData]);

  const signUp = async (email, password, metaData = {}) => {
    try {
      const data = await api.post('/auth/register', {
        email,
        password,
        role: metaData.role || 'buyer',
        company_name: metaData.company_name || 'My Company',
        full_name: metaData.full_name || '',
        gst_number: metaData.gst_number || '',
        location: metaData.location || 'Mumbai, India',
      });
      applyAuthData(data, false);
      return { data: { user: data.user }, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  };

  const signIn = async (email, password) => {
    try {
      const data = await api.post('/auth/login', { email, password });
      applyAuthData(data, false);
      return { data: { user: data.user }, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  };

  const signOut = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore logout network errors
    }
    clearAuthData();
    return { error: null };
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const data = await api.post('/auth/change-password', { currentPassword, newPassword });
      return { data, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  };

  const deleteAccount = async (password) => {
    try {
      await api.delete('/auth/account', { password });
      clearAuthData();
      return { error: null };
    } catch (err) {
      return { error: { message: err.message } };
    }
  };

  const devLogin = async (role = 'buyer') => {
    try {
      const data = await api.post('/auth/demo-login', { role });
      applyAuthData(data, true);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  };

  const updateSessionProfile = (updates) => {
    setProfile((prev) => {
      const next = { ...(prev || {}), ...updates };
      setUser((prevUser) => {
        const nextUser = prevUser
          ? { ...prevUser, user_metadata: { ...(prevUser.user_metadata || {}), ...updates } }
          : prevUser;
        setSession((prevSess) => ({ ...(prevSess || {}), user: nextUser, profile: next }));
        return nextUser;
      });
      return next;
    });
  };

  const value = {
    session,
    user,
    profile,
    isDemoMode,
    loading,
    signUp,
    signIn,
    signOut,
    changePassword,
    deleteAccount,
    devLogin,
    updateSessionProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
