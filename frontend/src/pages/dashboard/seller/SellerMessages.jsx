import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, User, Building2, MoreVertical, Paperclip, Smile, CheckCheck, Clock, ArrowLeft } from 'lucide-react';
import { useMessages } from '../../../hooks/useMessages';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { timeAgo } from '../../../utils/exportCSV';

const MessageBubble = ({ message, isOwn }) => (
  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4 animate-in fade-in slide-in-from-bottom-1 duration-300`}>
    {!isOwn && (
      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-bold mr-2 mt-auto border border-slate-200">
        {message.sender_name?.charAt(0) || 'S'}
      </div>
    )}
    <div className={`max-w-[75%] lg:max-w-[60%] px-4 py-3 rounded-2xl shadow-sm ${
      isOwn 
        ? 'bg-brand-mint text-white rounded-br-none' 
        : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none'
    }`}>
      <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{message.content}</p>
      <div className={`flex items-center justify-end gap-1 mt-1 ${isOwn ? 'text-white/70' : 'text-slate-400'}`}>
        <span className="text-[10px] font-bold uppercase">{timeAgo(message.created_at)}</span>
        {isOwn && <CheckCheck size={12} />}
      </div>
    </div>
  </div>
);

const SellerMessages = () => {
  const { user, profile } = useAuth();
  const toast = useToast();
  const { conversations, messages, activeConvId, setActiveConvId, sendMessage, loading } = useMessages();
  
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileListOpen, setIsMobileListOpen] = useState(true);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConversation = conversations.find(c => c.id === activeConvId);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConvId) return;
    
    const { error } = await sendMessage(activeConvId, inputText);
    if (error) toast.error('Failed to send message');
    else setInputText('');
  };

  const filteredConversations = conversations.filter(c => 
    c.participant_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.last_message?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-140px)] flex bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in zoom-in duration-500">
      {/* Sidebar - Conversation List */}
      <div className={`
        w-full lg:w-80 border-r border-slate-100 flex flex-col shrink-0
        ${!isMobileListOpen ? 'hidden lg:flex' : 'flex'}
      `}>
        <div className="p-6 border-b border-slate-50">
          <h2 className="text-xl font-extrabold text-slate-800 mb-4 tracking-tight">Messages</h2>
          <div className="flex items-center px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus-within:border-brand-mint transition-all">
            <Search size={16} className="text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Search chats..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none text-sm font-medium text-slate-600 w-full"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {filteredConversations.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-bold text-slate-400">No conversations found</p>
            </div>
          ) : (
            filteredConversations.map(conv => (
              <div 
                key={conv.id} 
                onClick={() => { setActiveConvId(conv.id); setIsMobileListOpen(false); }}
                className={`px-6 py-5 cursor-pointer transition-all border-l-4 ${
                  activeConvId === conv.id 
                    ? 'bg-brand-mint/5 border-brand-mint shadow-inner' 
                    : 'border-transparent hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200">
                    {conv.participant_name?.charAt(0) || 'P'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="text-sm font-bold text-slate-800 truncate">{conv.participant_name}</h4>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{timeAgo(conv.last_message_at)}</span>
                    </div>
                    <p className={`text-xs truncate mt-0.5 ${conv.unread ? 'text-slate-800 font-extrabold' : 'text-slate-500 font-medium'}`}>
                      {conv.last_message || 'Start a conversation'}
                    </p>
                  </div>
                  {conv.unread > 0 && <div className="w-2 h-2 bg-brand-mint rounded-full" />}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`
        flex-1 flex flex-col bg-slate-50/30
        ${isMobileListOpen ? 'hidden lg:flex' : 'flex'}
      `}>
        {activeConvId ? (
          <>
            {/* Chat Header */}
            <div className="h-20 px-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-4">
                <button onClick={() => setIsMobileListOpen(true)} className="lg:hidden p-2 text-slate-400 hover:text-slate-600">
                  <ArrowLeft size={20} />
                </button>
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-mint to-blue-500 flex items-center justify-center text-white font-bold border border-white shadow-sm">
                  {activeConversation?.participant_name?.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm leading-tight">{activeConversation?.participant_name}</h3>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-brand-mint rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Online Now</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-colors">
                  <Building2 size={20} />
                </button>
                <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              {loading && messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-8 h-8 border-4 border-brand-mint border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                messages.map(msg => (
                  <MessageBubble key={msg.id} message={msg} isOwn={msg.sender_id === user.id} />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-white border-t border-slate-100">
              <form onSubmit={handleSend} className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <button type="button" className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
                    <Paperclip size={18} />
                  </button>
                  <button type="button" className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
                    <Smile size={18} />
                  </button>
                </div>
                <div className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus-within:border-brand-mint/50 focus-within:ring-2 ring-brand-mint/10 transition-all">
                  <input 
                    type="text" 
                    placeholder="Type your message..." 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="bg-transparent outline-none text-sm font-medium text-slate-700 w-full placeholder:text-slate-400"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-12 h-12 rounded-2xl bg-brand-mint text-white flex items-center justify-center shadow-lg shadow-brand-mint/20 hover:bg-brand-mint/90 transition-all active:scale-90 disabled:bg-slate-200 disabled:shadow-none"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-6 animate-bounce">
              <MessageSquare size={40} className="text-brand-mint" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Select a conversation</h3>
            <p className="text-slate-500 font-medium max-w-xs mt-2">Choose a supplier or buyer from the list to start messaging.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerMessages;
