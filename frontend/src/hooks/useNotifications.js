import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';

const NOTIF_EVENT = 'biz_notifications_updated';

export const pushNotification = () => {
  window.dispatchEvent(new Event(NOTIF_EVENT));
};

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // ignore if unauthenticated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const handleSync = () => loadNotifications();
    window.addEventListener(NOTIF_EVENT, handleSync);
    return () => window.removeEventListener(NOTIF_EVENT, handleSync);
  }, [loadNotifications]);

  const markAsRead = useCallback(
    async (id) => {
      try {
        await api.patch(`/notifications/${id}/read`);
        await loadNotifications();
      } catch {
        // ignore
      }
    },
    [loadNotifications]
  );

  const markAllAsRead = useCallback(async () => {
    try {
      await api.patch('/notifications/read-all');
      await loadNotifications();
    } catch {
      // ignore
    }
  }, [loadNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  };
};
