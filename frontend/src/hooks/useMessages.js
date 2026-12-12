import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';

export const useMessages = (initialConvId = null) => {
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeConvId, setActiveConvIdState] = useState(initialConvId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get('/messages/conversations');
      const list = res.data || [];
      setConversations(list);
      setActiveConvIdState((prev) => prev || list[0]?.id || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (convId) => {
    if (!convId) {
      setMessages([]);
      return;
    }
    try {
      const res = await api.get(`/messages/conversations/${convId}/messages`);
      setMessages(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (activeConvId) {
      loadMessages(activeConvId);
    }
  }, [activeConvId, loadMessages]);

  const markAsRead = useCallback(async (convId) => {
    if (!convId) return { error: null };
    try {
      await api.patch(`/messages/conversations/${convId}/read`);
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
      );
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  }, []);

  const setActiveConvId = useCallback(
    (convId) => {
      setActiveConvIdState(convId);
      if (convId) markAsRead(convId);
    },
    [markAsRead]
  );

  const sendMessage = useCallback(
    async (convId, content) => {
      const text = (content || '').trim();
      if (!convId || !text) return { error: 'Empty message' };
      try {
        const res = await api.post(`/messages/conversations/${convId}/messages`, { content: text });
        setMessages((prev) => [...prev, res.data]);
        await loadConversations();
        return { data: res.data, error: null };
      } catch (err) {
        return { data: null, error: err.message };
      }
    },
    [loadConversations]
  );

  const startConversation = useCallback(
    async ({ participantId, participantName, contextTag = '' }) => {
      try {
        const res = await api.post('/messages/conversations', {
          participantId,
          participantName,
          contextTag,
        });
        await loadConversations();
        setActiveConvId(res.data.id);
        return { conversation: res.data, error: null };
      } catch (err) {
        return { conversation: null, error: err.message };
      }
    },
    [loadConversations, setActiveConvId]
  );

  return {
    conversations,
    messages,
    activeConvId,
    setActiveConvId,
    loading,
    error,
    sendMessage,
    startConversation,
    markAsRead,
    refetch: loadConversations,
  };
};
