import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export const useProfile = (userId) => {
  const { user, profile: sessionProfile, updateSessionProfile } = useAuth();
  const targetId = userId || user?.id;

  const [profile, setProfile] = useState(sessionProfile || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!targetId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/profile/${targetId}`);
      setProfile(res.data);
    } catch (err) {
      setProfile(sessionProfile || null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [targetId, sessionProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (_id, updates) => {
    try {
      const res = await api.patch('/profile', updates);
      setProfile(res.data);
      if (updateSessionProfile) {
        updateSessionProfile(res.data);
      }
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const fetchSellerProfiles = useCallback(async (query = '') => {
    try {
      const params = query ? `?q=${encodeURIComponent(query)}` : '';
      const res = await api.get(`/profile/suppliers${params}`);
      return { data: res.data || [], error: null };
    } catch (err) {
      return { data: [], error: err.message };
    }
  }, []);

  return {
    profile,
    loading,
    error,
    updateProfile,
    fetchSellerProfiles,
    refetch: fetchProfile,
  };
};
