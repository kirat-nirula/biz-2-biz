import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Send, Building2, CheckCheck, ArrowLeft, MessageSquare, Tag } from 'lucide-react';
import { useMessages } from '../../../hooks/useMessages';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { timeAgo } from '../../../utils/exportCSV';

const MessageBubble = ({ message, isOwn }) => (
  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3.5`}>
    {!isOwn && (
      <div className="size-8 rounded-lg bg-surface-subtle border border-brand-dark/10 flex items-center justify-center text-brand-dark/70 text-xs font-bold mr-2 mt-auto shrink-0">
        {message.sender_name?.charAt(0) || 'B'}
      </div>
    )}
    <div
      className={`max-w-[78%] lg:max-w-[64%] px-4 py-3 rounded-2xl ${
        isOwn
          ? 'bg-brand-navy text-white rounded-br-sm'
          : 'bg-white border border-brand-dark/10 text-brand-dark rounded-bl-sm'
      }`}
    >
      {!isOwn && (
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/45 mb-1">
          {message.sender_name}
        </p>
      )}
      <p className="text-sm font-normal leading-relaxed whitespace-pre-wrap">{message.content}</p>
      <div
        className={`flex items-center justify-end gap-1 mt-1.5 font-mono text-[10px] ${
          isOwn ? 'text-white/60' : 'text-brand-dark/45'
        }`}
      >
        <span>{timeAgo(message.created_at)}</span>
        {isOwn && <CheckCheck size={12} className="text-brand-mint-bright" />}
      </div>
    </div>
  </div>
);

const QUICK_TEMPLATES = {
  buyer: [
    'Please share bulk MOQ pricing and GST breakdown.',
    'Can you confirm dispatch and delivery lead time?',
    'Please share quality test certificates.',
  ],
  seller: [
    'Inventory is ready for dispatch.',
    'Updated quote with GST breakdown has been shared.',
    'GST invoice and transport details will follow shortly.',
  ],
};

const SellerMessagesInner = ({ initialConvId }) => {
  const { user, profile } = useAuth();
  const toast = useToast();

  const { conversations, messages, activeConvId, setActiveConvId, sendMessage, loading } =
    useMessages(initialConvId);

  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileListOpen, setIsMobileListOpen] = useState(!initialConvId);

  const messagesEndRef = useRef(null);
  const role = profile?.role || 'buyer';
  const currentUserId = user?.id;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConversation = conversations.find((c) => c.id === activeConvId);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConvId) return;

    const { error } = await sendMessage(activeConvId, inputText);
    if (error) toast.error('Failed to send message.');
    else setInputText('');
  };

  const filteredConversations = conversations.filter(
    (c) =>
      c.participant_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.last_message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.context_tag?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const templates = QUICK_TEMPLATES[role] || QUICK_TEMPLATES.buyer;

  return (
    <div className="h-[calc(100dvh-132px)] min-h-[520px] flex ledger-panel overflow-hidden">
      {/* Conversation Sidebar */}
      <div
        className={`w-full lg:w-80 border-r border-brand-dark/10 flex flex-col shrink-0 bg-white ${
          !isMobileListOpen ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-brand-dark/8">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-display font-bold text-lg text-brand-dark">Messages</h1>
            <span className="font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-brand-sage-soft text-brand-mint-dark tabular-nums">
              {conversations.length}
            </span>
          </div>
          <div className="flex items-center px-3 py-2 bg-surface-subtle border border-brand-dark/10 rounded-xl focus-within:bg-white focus-within:border-brand-mint transition-colors">
            <Search size={15} className="text-brand-dark/40 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search threads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none text-xs font-medium text-brand-dark placeholder:text-brand-dark/40 w-full"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto ledger-scroll p-2 flex flex-col gap-1">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-xs font-semibold text-brand-dark/55">No conversations yet</p>
              <p className="text-[11px] text-brand-dark/40 mt-1">
                Start a thread from an order, inquiry, or supplier profile.
              </p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = activeConvId === conv.id;
              return (
                <button
                  type="button"
                  key={conv.id}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setIsMobileListOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors border ${
                    isSelected
                      ? 'bg-brand-sage-soft/75 border-brand-mint/30'
                      : 'border-transparent hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="size-9 rounded-lg bg-brand-navy text-brand-mint-bright flex items-center justify-center font-display font-bold text-xs shrink-0">
                      {conv.participant_name?.charAt(0) || 'P'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-bold text-brand-dark truncate">
                          {conv.participant_name}
                        </h4>
                        <span className="font-mono text-[10px] text-brand-dark/45 shrink-0">
                          {timeAgo(conv.last_message_at)}
                        </span>
                      </div>
                      {conv.context_tag && (
                        <p className="font-mono text-[10px] font-semibold text-brand-mint-dark truncate mt-0.5">
                          {conv.context_tag}
                        </p>
                      )}
                      <p
                        className={`text-xs truncate mt-1 ${
                          conv.unread ? 'text-brand-dark font-semibold' : 'text-brand-dark/55'
                        }`}
                      >
                        {conv.last_message || 'Start a conversation'}
                      </p>
                    </div>
                    {conv.unread > 0 && <span className="size-2 bg-brand-mint rounded-full mt-1.5 shrink-0" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Thread Area */}
      <div
        className={`flex-1 flex flex-col bg-surface-subtle/60 min-w-0 ${
          isMobileListOpen ? 'hidden lg:flex' : 'flex'
        }`}
      >
        {activeConvId && activeConversation ? (
          <>
            {/* Thread Header */}
            <div className="h-16 px-5 border-b border-brand-dark/8 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsMobileListOpen(true)}
                  aria-label="Back to conversations"
                  className="lg:hidden size-9 rounded-xl flex items-center justify-center text-brand-dark/60 hover:bg-surface-subtle"
                >
                  <ArrowLeft size={18} />
                </button>
                <div className="size-9 rounded-lg bg-brand-navy text-brand-mint-bright flex items-center justify-center font-display font-bold text-xs shrink-0">
                  {activeConversation.participant_name?.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-brand-dark text-sm leading-tight truncate">
                    {activeConversation.participant_name}
                  </h2>
                  {activeConversation.context_tag && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-brand-mint-dark mt-0.5 truncate max-w-[260px]">
                      <Tag size={10} /> {activeConversation.context_tag}
                    </span>
                  )}
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-brand-dark/50 shrink-0">
                <Building2 size={15} />
                <span>Direct B2B Thread</span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto ledger-scroll p-5">
              {loading && messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="size-7 border-3 border-brand-mint border-t-transparent rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="size-12 rounded-2xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-mint-dark mb-3">
                    <MessageSquare size={22} />
                  </div>
                  <p className="text-sm font-semibold text-brand-dark">Start the conversation</p>
                  <p className="text-xs text-brand-dark/55 mt-1">
                    Select a quick prompt below or write your message.
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isOwn={Boolean(currentUserId && msg.sender_id === currentUserId)}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="px-5 py-3.5 bg-white border-t border-brand-dark/8 flex flex-col gap-2.5 shrink-0">
              <div className="flex flex-wrap gap-1.5">
                {templates.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setInputText(tpl)}
                    className="btn-tactile text-[11px] font-medium text-brand-dark/70 bg-surface-subtle hover:bg-brand-sage-soft hover:text-brand-mint-dark border border-brand-dark/10 px-2.5 py-1 rounded-lg"
                  >
                    {tpl}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSend} className="flex items-center gap-2.5">
                <input
                  type="text"
                  placeholder="Write a message regarding pricing, MOQ, or dispatch..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="ledger-input flex-1"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  aria-label="Send message"
                  className="btn-tactile size-10 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white flex items-center justify-center shadow-xs disabled:bg-brand-dark/15 disabled:text-brand-dark/40 shrink-0"
                >
                  <Send size={17} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <div className="size-14 rounded-2xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-mint-dark mb-4">
              <MessageSquare size={26} />
            </div>
            <h2 className="font-display font-bold text-lg text-brand-dark">Select a conversation</h2>
            <p className="text-xs sm:text-sm text-brand-dark/55 max-w-xs mt-1">
              Choose a thread from the left panel to negotiate quotes or follow up on fulfillment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const SellerMessages = () => {
  const location = useLocation();
  const initialConvId = location.state?.convId || null;
  return <SellerMessagesInner key={initialConvId || 'default'} initialConvId={initialConvId} />;
};

export default SellerMessages;
