import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';


export const useProfile = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateProfile = async (updates) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: updateErr } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (updateErr) throw updateErr;
      return { data, error: null };
    } catch (err) {
      setError(err.message);
      return { data: null, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (file) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      const { error: uploadErr } = await supabase.storage.from('avatars').upload(fileName, file, { upsert: true });
      if (uploadErr) throw uploadErr;

      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
      await updateProfile({ avatar_url: publicUrl });
      return { url: publicUrl, error: null };
    } catch (err) {
      return { url: null, error: err.message };
    }
  };

  const fetchSellerProfiles = async (searchQuery = '') => {
    try {
      let query = supabase.from('profiles').select('*').eq('role', 'seller');
      if (searchQuery) {
        query = query.or(`company_name.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`);
      }
      query = query.order('company_name', { ascending: true });

      const { data, error: fetchErr } = await query;
      if (fetchErr) throw fetchErr;
      return { data: data || [], error: null };
    } catch (err) {
      return { data: [], error: err.message };
    }
  };

  return { profile, loading, error, updateProfile, uploadAvatar, fetchSellerProfiles };
};
