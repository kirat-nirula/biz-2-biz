import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, MessageSquare, User, LogOut, Settings, ChevronDown, Monitor, Search as SearchIcon, X, Check, Package, FileText, Info } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotifications } from '../../../hooks/useNotifications';
import { useMessages } from '../../../hooks/useMessages';
import { timeAgo } from '../../../utils/exportCSV';
import { useNavigate, useLocation } from 'react-router-dom';

const TopHeader = () => {
  const { user, profile, signOut } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { conversations } = useMessages();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalConversationsUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      // Logic for global search redirection
      const prefix = location.pathname.includes('/buyer/') ? '/dashboard/buyer/' : '/dashboard/seller/';
      if (searchQuery.toLowerCase().includes('order')) navigate(`${prefix}orders`);
      else if (searchQuery.toLowerCase().includes('rfq')) navigate(`${prefix}rfqs`);
      else if (location.pathname.includes('/seller')) navigate('/dashboard/seller/products');
      else navigate('/dashboard/buyer/suppliers');
      setSearchOpen(false);
    }
  };

  return (
    <header className="h-18 lg:h-20 bg-white/80 backdrop-blur-md border-b border-white/80 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-[60] shadow-sm">
      {/* Mobile Search Toggle / Title */}
      <div className="flex items-center gap-4 lg:w-96">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight lg:hidden">Dashboard</h2>
        
        {/* Desktop Search Bar */}
        <div className="hidden lg:flex items-center w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus-within:border-brand-mint/50 focus-within:ring-2 ring-brand-mint/10 transition-all">
          <Search size={18} className="text-slate-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search documents, products..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            className="bg-transparent border-none outline-none text-sm font-medium text-slate-600 w-full placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 lg:gap-5">
        {/* Global Search Mobile */}
        <button 
          onClick={() => setSearchOpen(true)}
          className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors"
        >
          <Search size={22} />
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className={`p-2 lg:p-2.5 rounded-xl transition-all relative ${notifOpen ? 'bg-brand-mint/10 text-brand-mint' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Bell size={22} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 border-2 border-white rounded-full text-[10px] text-white font-black flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 mt-3 w-80 lg:w-96 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <span className="text-sm font-black text-slate-800 uppercase tracking-widest">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[10px] font-black text-brand-mint uppercase tracking-widest hover:underline">Mark all read</button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-10 py-12 text-center">
                    <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Bell size={20} className="text-slate-300" />
                    </div>
                    <p className="text-sm font-bold text-slate-400">All caught up!</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => { if (!n.is_read) markAsRead(n.id); if (n.link) navigate(n.link); setNotifOpen(false); }}
                      className={`px-5 py-4 hover:bg-slate-50 cursor-pointer transition-colors relative flex gap-3 ${!n.is_read ? 'bg-brand-mint/5' : ''}`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        n.type === 'order' ? 'bg-blue-50 border-blue-100 text-blue-500' : 
                        n.type === 'rfq' ? 'bg-brand-mint/10 border-brand-mint/20 text-brand-mint' : 
                        'bg-slate-50 border-slate-100 text-slate-500'
                      }`}>
                        {n.type === 'order' ? <Package size={18} /> : n.type === 'rfq' ? <FileText size={18} /> : <Info size={18} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-slate-800 leading-tight truncate">{n.title}</h4>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1.5 uppercase tracking-tighter">{timeAgo(n.created_at)}</p>
                      </div>
                      {!n.is_read && <div className="absolute top-4 right-5 w-2 h-2 bg-brand-mint rounded-full" />}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Messages Shortcut */}
        <button className="p-2 lg:p-2.5 rounded-xl text-slate-500 hover:bg-slate-50 transition-all relative">
          <MessageSquare size={22} />
          {totalConversationsUnread > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-500 border-2 border-white rounded-full text-[10px] text-white font-black flex items-center justify-center">
              {totalConversationsUnread}
            </span>
          )}
        </button>

        {/* Separator */}
        <div className="h-8 w-[1px] bg-slate-100 mx-1 hidden lg:block" />

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className={`flex items-center gap-2 lg:gap-3 p-1 pl-1 lg:pl-2 rounded-xl transition-all ${profileOpen ? 'bg-slate-800 text-white' : 'hover:bg-slate-50'}`}
          >
            <div className="hidden lg:block text-right">
              <p className="text-xs font-black uppercase tracking-widest opacity-60">Admin</p>
              <p className="text-sm font-extrabold truncate max-w-[120px]">{profile?.company_name || user?.email?.split('@')[0]}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-mint to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              {profile?.company_name?.charAt(0) || 'U'}
            </div>
            <ChevronDown size={14} className={`hidden lg:block transition-transform duration-300 ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 animate-in fade-in slide-in-from-top-2 duration-200 z-[100]">
              <div className="px-5 py-2 lg:hidden border-b border-slate-50 mb-2 pb-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Account</p>
                <p className="text-sm font-black text-slate-800">{profile?.company_name || user?.email}</p>
              </div>
              <div className="px-5 py-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Manage</p>
                <button 
                  onClick={() => { navigate('/dashboard/settings'); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-50 transition-colors text-sm font-bold text-slate-600"
                >
                  <Settings size={18} /> Settings
                </button>
                <button 
                  onClick={() => { navigate('/dashboard/profile'); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-50 transition-colors text-sm font-bold text-slate-600"
                >
                  <User size={18} /> Edit Profile
                </button>
              </div>
              <div className="h-[1px] bg-slate-50 my-2" />
              <div className="px-5 py-2">
                <button 
                  onClick={signOut}
                  className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-red-50 transition-colors text-sm font-bold text-red-500"
                >
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Search Overlay Mobile */}
      {searchOpen && (
        <div className="fixed inset-0 z-[200] bg-white flex flex-col p-6 animate-in fade-in duration-200">
          <div className="flex items-center gap-4 mb-8">
            <SearchIcon size={24} className="text-brand-mint" />
            <input 
              autoFocus
              type="text" 
              placeholder="Search everything..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="flex-1 bg-transparent border-none outline-none text-xl font-bold text-slate-800 placeholder:text-slate-300"
            />
            <button onClick={() => setSearchOpen(false)} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600">
              <X size={20} />
            </button>
          </div>
          <div className="flex flex-col gap-6">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Suggestions</h4>
            <div className="grid grid-cols-2 gap-3">
              {['Orders', 'Products', 'Suppliers', 'Quotes', 'Messages', 'Settings'].map(item => (
                <button key={item} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 font-bold text-slate-700 text-sm">
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default TopHeader;
