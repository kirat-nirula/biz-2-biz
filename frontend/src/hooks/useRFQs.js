import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';

export const useRFQs = (options = {}) => {
  const { searchQuery = '', statusFilter = '' } = options;
  const [rfqs, setRfqs] = useState([]);
  const [metrics, setMetrics] = useState({ total: 0, active: 0, quoted: 0, accepted: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRFQs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get(`/rfqs?${params.toString()}`);
      setRfqs(res.data || []);
      if (res.metrics) setMetrics(res.metrics);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    loadRFQs();
  }, [loadRFQs]);

  const grouped = {
    new: rfqs.filter((r) => r.status === 'new'),
    review: rfqs.filter((r) => r.status === 'review'),
    quoted: rfqs.filter((r) => r.status === 'quoted'),
    accepted: rfqs.filter((r) => r.status === 'accepted'),
    rejected: rfqs.filter((r) => r.status === 'rejected'),
  };

  const createRFQ = async (data) => {
    try {
      const res = await api.post('/rfqs', data);
      await loadRFQs();
      window.dispatchEvent(new Event('biz_notifications_updated'));
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const updateRFQStatus = async (id, newStatus) => {
    try {
      const res = await api.patch(`/rfqs/${id}/status`, { status: newStatus });
      await loadRFQs();
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const submitQuote = async (id, quoteData) => {
    try {
      const res = await api.post(`/rfqs/${id}/quote`, quoteData);
      await loadRFQs();
      window.dispatchEvent(new Event('biz_notifications_updated'));
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const deleteRFQ = async (id) => {
    try {
      await api.delete(`/rfqs/${id}`);
      await loadRFQs();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  return {
    rfqs,
    grouped,
    loading,
    error,
    metrics,
    refetch: loadRFQs,
    createRFQ,
    updateRFQStatus,
    submitQuote,
    deleteRFQ,
  };
};
