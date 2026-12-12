import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';

export const useOrders = (options = {}) => {
  const { searchQuery = '', statusFilter = '' } = options;
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    delivered: 0,
    shipped: 0,
    processing: 0,
    pending: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (statusFilter) params.set('status', statusFilter);
      const res = await api.get(`/orders?${params.toString()}`);
      setOrders(res.data || []);
      if (res.metrics) setMetrics(res.metrics);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const createOrder = async (data) => {
    try {
      const res = await api.post('/orders', data);
      await loadOrders();
      window.dispatchEvent(new Event('biz_products_updated'));
      window.dispatchEvent(new Event('biz_notifications_updated'));
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const updateOrderStatus = async (id, newStatus) => {
    try {
      const res = await api.patch(`/orders/${id}/status`, { status: newStatus });
      await loadOrders();
      window.dispatchEvent(new Event('biz_notifications_updated'));
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const deleteOrder = async (id) => {
    try {
      await api.delete(`/orders/${id}`);
      await loadOrders();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  return {
    orders,
    totalCount: orders.length,
    loading,
    error,
    metrics,
    refetch: loadOrders,
    createOrder,
    updateOrderStatus,
    deleteOrder,
  };
};
