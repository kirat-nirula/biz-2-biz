import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const MOCK_CONVERSATIONS = [
  { id: 'conv-1', partner_id: 'buyer-001', partner_name: 'ElectroCorp', partner_avatar: null, last_message: 'Can you send the specs for the copper wiring?', last_message_at: new Date(Date.now() - 1800000).toISOString(), unread: 2 },
  { id: 'conv-2', partner_id: 'buyer-002', partner_name: 'BuildIt Inc', partner_avatar: null, last_message: 'Order has been shipped!', last_message_at: new Date(Date.now() - 3600000).toISOString(), unread: 0 },
  { id: 'conv-3', partner_id: 'buyer-003', partner_name: 'Safety First', partner_avatar: null, last_message: 'Thank you for the quick delivery', last_message_at: new Date(Date.now() - 86400000).toISOString(), unread: 0 },
];

const MOCK_MESSAGES = {
  'buyer-001': [
    { id: 'm1', sender_id: 'buyer-001', receiver_id: 'dev-user-000', content: 'Hi, I am interested in the Copper Wiring Bundle', created_at: new Date(Date.now() - 7200000).toISOString() },
    { id: 'm2', sender_id: 'dev-user-000', receiver_id: 'buyer-001', content: 'Hello! Yes, we have it in stock. What quantity do you need?', created_at: new Date(Date.now() - 5400000).toISOString() },
    { id: 'm3', sender_id: 'buyer-001', receiver_id: 'dev-user-000', content: 'About 500 units. Can you send the specs for the copper wiring?', created_at: new Date(Date.now() - 1800000).toISOString() },
  ],
  'buyer-002': [
    { id: 'm4', sender_id: 'dev-user-000', receiver_id: 'buyer-002', content: 'Your order ORD-2098 has been shipped!', created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: 'm5', sender_id: 'buyer-002', receiver_id: 'dev-user-000', content: 'Order has been shipped!', created_at: new Date(Date.now() - 3600000).toISOString() },
  ],
};

const isDevMode = (user) => user?.id === 'dev-user-000';

export const useMessages = (partnerId = null) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Fetch conversation list ──
  const fetchConversations = useCallback(async () => {
    setLoading(true);
    try {
      if (isDevMode(user)) {
        setConversations([...MOCK_CONVERSATIONS]);
        setLoading(false);
        return;
      }

      // Get distinct conversation partners
      const { data, error: fetchErr } = await supabase
        .from('messages')
        .select('*, sender:profiles!sender_id(company_name), receiver:profiles!receiver_id(company_name)')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;

      // Group by conversation partner
      const convMap = {};
      (data || []).forEach(msg => {
        const pId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
        const pName = msg.sender_id === user.id ? msg.receiver?.company_name : msg.sender?.company_name;
        if (!convMap[pId]) {
          convMap[pId] = { id: pId, partner_id: pId, partner_name: pName || 'Unknown', last_message: msg.content, last_message_at: msg.created_at, unread: 0 };
        }
      });
      setConversations(Object.values(convMap));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // ── Fetch messages for a specific conversation ──
  const fetchMessages = useCallback(async () => {
    if (!partnerId) return;
    setLoading(true);
    try {
      if (isDevMode(user)) {
        setMessages(MOCK_MESSAGES[partnerId] || []);
        setLoading(false);
        return;
      }

      const { data, error: fetchErr } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (fetchErr) throw fetchErr;
      setMessages(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, partnerId]);

  useEffect(() => {
    if (partnerId) fetchMessages();
    else fetchConversations();
  }, [partnerId, fetchMessages, fetchConversations]);

  // ── Realtime subscription for new messages ──
  useEffect(() => {
    if (isDevMode(user) || !user?.id) return;

    const channel = supabase
      .channel('messages-realtime')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `receiver_id=eq.${user.id}`,
      }, (payload) => {
        if (partnerId && payload.new.sender_id === partnerId) {
          setMessages(prev => [...prev, payload.new]);
        }
        fetchConversations();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, partnerId, fetchConversations]);

  const sendMessage = async (receiverId, content) => {
    try {
      if (isDevMode(user)) {
        const newMsg = {
          id: `m${Date.now()}`,
          sender_id: user.id,
          receiver_id: receiverId,
          content,
          created_at: new Date().toISOString(),
        };
        if (!MOCK_MESSAGES[receiverId]) MOCK_MESSAGES[receiverId] = [];
        MOCK_MESSAGES[receiverId].push(newMsg);
        if (partnerId) setMessages([...MOCK_MESSAGES[receiverId]]);
        return { data: newMsg, error: null };
      }

      const { data, error } = await supabase.from('messages').insert({ sender_id: user.id, receiver_id: receiverId, content }).select().single();
      if (error) throw error;
      if (partnerId) setMessages(prev => [...prev, data]);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  return {
    conversations,
    messages,
    loading,
    error,
    refetchConversations: fetchConversations,
    refetchMessages: fetchMessages,
    sendMessage,
  };
};
