import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';


export const useOrders = (options = {}) => {
  const { user, profile } = useAuth();
  const { role = profile?.role, searchQuery = '', statusFilter = '', page = 1, pageSize = 10 } = options;

  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // ── Real Supabase query ──
      let query;
      if (role === 'seller') {
        // Seller sees orders for their products
        query = supabase
          .from('orders')
          .select('*, products!product_id(name, seller_id), profiles!buyer_id(company_name)', { count: 'exact' })
          .eq('products.seller_id', user.id);
      } else {
        // Buyer sees their own orders
        query = supabase
          .from('orders')
          .select('*, products!product_id(name, seller_id, profiles!seller_id(company_name))', { count: 'exact' })
          .eq('buyer_id', user.id);
      }

      if (statusFilter) {
        query = query.eq('status', statusFilter);
      }

      query = query.order('created_at', { ascending: false });

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error: fetchErr, count } = await query;
      if (fetchErr) throw fetchErr;
      setOrders(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      console.error('useOrders fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, role, searchQuery, statusFilter, page, pageSize]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
      if (error) throw error;
      await fetchOrders();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const createOrder = async (orderData) => {
    try {
      const { data, error } = await supabase.from('orders').insert({ ...orderData, buyer_id: user.id }).select().single();
      if (error) throw error;
      await fetchOrders();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  // ── Computed metrics ──
  const metrics = {
    total: totalCount,
    processing: orders.filter(o => o.status === 'processing' || o.status === 'pending').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    totalRevenue: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.total_price || 0), 0),
  };

  return {
    orders,
    totalCount,
    loading,
    error,
    metrics,
    totalPages: Math.ceil(totalCount / pageSize),
    refetch: fetchOrders,
    updateOrderStatus,
    createOrder,
  };
};
