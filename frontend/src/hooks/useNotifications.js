import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const MOCK_NOTIFICATIONS = [
  { id: 'n1', user_id: 'dev-user-000', title: 'New RFQ Received', message: 'ElectroCorp sent a quote request for Copper Wiring Bundle', type: 'rfq', is_read: false, link: '/dashboard/seller/inquiries', created_at: new Date(Date.now() - 1800000).toISOString() },
  { id: 'n2', user_id: 'dev-user-000', title: 'Order Shipped', message: 'Order ORD-2098 has been shipped to BuildIt Inc', type: 'order', is_read: false, link: '/dashboard/seller/orders', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 'n3', user_id: 'dev-user-000', title: 'New Message', message: 'You have a new message from Safety First', type: 'message', is_read: true, link: '/dashboard/seller/messages', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'n4', user_id: 'dev-user-000', title: 'Order Completed', message: 'Order ORD-2097 has been marked as delivered', type: 'order', is_read: true, link: '/dashboard/seller/orders', created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
  { id: 'n5', user_id: 'dev-user-000', title: 'Welcome!', message: 'Welcome to the B2B Marketplace. Set up your company profile to get started.', type: 'system', is_read: true, link: '/dashboard/seller/settings', created_at: new Date(Date.now() - 7 * 86400000).toISOString() },
];

const isDevMode = (user) => user?.id === 'dev-user-000';

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isDevMode(user)) {
        setNotifications([...MOCK_NOTIFICATIONS]);
        setLoading(false);
        return;
      }

      const { data, error: fetchErr } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (fetchErr) throw fetchErr;
      setNotifications(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // ── Realtime subscription ──
  useEffect(() => {
    if (isDevMode(user) || !user?.id) return;

    const channel = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        setNotifications(prev => [payload.new, ...prev]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const markAsRead = async (notifId) => {
    try {
      if (isDevMode(user)) {
        const idx = MOCK_NOTIFICATIONS.findIndex(n => n.id === notifId);
        if (idx !== -1) MOCK_NOTIFICATIONS[idx].is_read = true;
        setNotifications([...MOCK_NOTIFICATIONS]);
        return { error: null };
      }

      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
      if (error) throw error;
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, is_read: true } : n));
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const markAllAsRead = async () => {
    try {
      if (isDevMode(user)) {
        MOCK_NOTIFICATIONS.forEach(n => n.is_read = true);
        setNotifications([...MOCK_NOTIFICATIONS]);
        return { error: null };
      }

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return { notifications, unreadCount, loading, error, refetch: fetchNotifications, markAsRead, markAllAsRead };
};

// ── Helper to create notifications from other hooks ──
export const createNotification = async (userId, title, message, type = 'system', link = null) => {
  try {
    if (userId === 'dev-user-000' || userId?.startsWith('buyer-') || userId?.startsWith('seller-')) {
      MOCK_NOTIFICATIONS.unshift({
        id: `n${Date.now()}`,
        user_id: userId,
        title,
        message,
        type,
        is_read: false,
        link,
        created_at: new Date().toISOString(),
      });
      return { error: null };
    }

    const { error } = await supabase.from('notifications').insert({ user_id: userId, title, message, type, link });
    if (error) throw error;
    return { error: null };
  } catch (err) {
    console.error('createNotification error:', err);
    return { error: err.message };
  }
};
