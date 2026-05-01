import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';


export const useRFQs = (options = {}) => {
  const { user, profile } = useAuth();
  const { role = profile?.role, searchQuery = '', statusFilter = '' } = options;

  const [rfqs, setRFQs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRFQs = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase.from('rfqs').select('*');
      if (role === 'seller') {
        query = query.eq('seller_id', user.id);
      } else {
        query = query.eq('buyer_id', user.id);
      }
      if (statusFilter) query = query.eq('status', statusFilter);
      query = query.order('created_at', { ascending: false });

      const { data, error: fetchErr } = await query;
      if (fetchErr) throw fetchErr;
      setRFQs(data || []);
    } catch (err) {
      console.error('useRFQs fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, role, searchQuery, statusFilter]);

  useEffect(() => { fetchRFQs(); }, [fetchRFQs]);

  const createRFQ = async (rfqData) => {
    try {
      const { data, error } = await supabase.from('rfqs').insert({ ...rfqData, buyer_id: user.id }).select().single();
      if (error) throw error;
      await fetchRFQs();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const updateRFQStatus = async (rfqId, newStatus, extraData = {}) => {
    try {
      const { error } = await supabase.from('rfqs').update({ status: newStatus, ...extraData }).eq('id', rfqId);
      if (error) throw error;
      await fetchRFQs();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const submitQuote = async (rfqId, quoteData) => {
    return updateRFQStatus(rfqId, 'quoted', {
      quoted_price: quoteData.quoted_price,
      delivery_timeline: quoteData.delivery_timeline,
      notes: quoteData.notes,
    });
  };

  // ── Grouped by status for Kanban ──
  const grouped = {
    new: rfqs.filter(r => r.status === 'new'),
    review: rfqs.filter(r => r.status === 'review'),
    quoted: rfqs.filter(r => r.status === 'quoted'),
    accepted: rfqs.filter(r => r.status === 'accepted'),
    rejected: rfqs.filter(r => r.status === 'rejected'),
  };

  const metrics = {
    total: rfqs.length,
    active: rfqs.filter(r => ['new', 'review'].includes(r.status)).length,
    quoted: rfqs.filter(r => r.status === 'quoted').length,
    accepted: rfqs.filter(r => r.status === 'accepted').length,
  };

  return {
    rfqs,
    grouped,
    metrics,
    loading,
    error,
    refetch: fetchRFQs,
    createRFQ,
    updateRFQStatus,
    submitQuote,
  };
};
