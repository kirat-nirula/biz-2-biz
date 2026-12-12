import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  MessageSquare,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Menu,
  Package,
  FileText,
  Info,
  Plus,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotifications } from '../../../hooks/useNotifications';
import { useMessages } from '../../../hooks/useMessages';
import { timeAgo } from '../../../utils/exportCSV';
import { useNavigate, useLocation } from 'react-router-dom';

const ROUTE_TITLES = {
  '/dashboard/buyer': 'Overview',
  '/dashboard/buyer/suppliers': 'Marketplace',
  '/dashboard/buyer/rfqs': 'Quotes & RFQs',
  '/dashboard/buyer/orders': 'Purchase Orders',
  '/dashboard/buyer/wishlist': 'Saved Wishlist',
  '/dashboard/buyer/messages': 'Messages',
  '/dashboard/seller': 'Overview',
  '/dashboard/seller/products': 'Product Catalog',
  '/dashboard/seller/inquiries': 'Buyer Inquiries',
  '/dashboard/seller/orders': 'Fulfillment Orders',
  '/dashboard/seller/customers': 'Customers',
  '/dashboard/seller/messages': 'Messages',
  '/dashboard/settings': 'Settings',
  '/dashboard/profile': 'Settings',
};

const TopHeader = ({ onOpenPalette, onOpenSidebar }) => {
  const { user, profile, signOut } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { conversations } = useMessages();
  const navigate = useNavigate();
  const location = useLocation();
  const role = profile?.role || (location.pathname.includes('/seller') ? 'seller' : 'buyer');
  const isSeller = role === 'seller';

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const totalConversationsUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';
  const displayName = profile?.company_name || user?.email?.split('@')[0] || 'Account';

  return (
    <header className="h-16 bg-white border-b border-brand-dark/10 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-[60] shrink-0">
      {/* Left: Mobile Menu + Current Section + Command Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-2xl">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden size-10 flex items-center justify-center rounded-xl bg-surface-subtle border border-brand-dark/10 text-brand-dark hover:bg-surface-muted shrink-0"
        >
          <Menu size={19} />
        </button>

        <span className="hidden md:inline-flex items-center font-display font-bold text-sm text-brand-dark shrink-0 pr-3 border-r border-brand-dark/10">
          {pageTitle}
        </span>

        <button
          type="button"
          onClick={onOpenPalette}
          className="btn-tactile flex items-center justify-between flex-1 max-w-md px-3.5 py-2 bg-surface-subtle border border-brand-dark/10 rounded-xl hover:border-brand-mint/60 hover:bg-white text-left group min-w-0"
        >
          <span className="flex items-center text-xs sm:text-[13px] font-medium text-brand-dark/50 group-hover:text-brand-dark/75 truncate">
            <Search size={15} className="text-brand-dark/40 mr-2.5 shrink-0" />
            <span className="truncate">Search workspace...</span>
          </span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brand-dark/55 bg-white border border-brand-dark/12 rounded-md ml-2 shrink-0">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Primary Shortcut + Notifications + Messages + Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 ml-3 shrink-0">
        <button
          type="button"
          onClick={() => navigate(isSeller ? '/dashboard/seller/products' : '/dashboard/buyer/rfqs')}
          className="btn-tactile hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
        >
          <Plus size={15} />
          <span>{isSeller ? 'Add SKU' : 'New RFQ'}</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className={`btn-tactile size-10 rounded-xl flex items-center justify-center relative ${
              notifOpen
                ? 'bg-brand-sage-soft text-brand-mint-dark'
                : 'text-brand-dark/65 hover:bg-surface-subtle hover:text-brand-dark'
            }`}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-red-500 border-2 border-white rounded-full font-mono text-[9px] text-white font-bold flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="popover-surface absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-brand-dark/12 overflow-hidden z-[110]">
              <div className="px-4 py-3 border-b border-brand-dark/8 flex items-center justify-between bg-surface-subtle">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-sm text-brand-dark">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-brand-mint/12 text-brand-mint-dark font-mono text-[10px] font-bold tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-mint-dark hover:underline"
                  >
                    <CheckCheck size={13} />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-88 overflow-y-auto ledger-scroll divide-y divide-brand-dark/6">
                {notifications.length === 0 ? (
                  <div className="px-6 py-10 text-center">
                    <div className="size-10 rounded-xl bg-surface-subtle border border-brand-dark/8 flex items-center justify-center text-brand-dark/35 mx-auto mb-2.5">
                      <Bell size={18} />
                    </div>
                    <p className="text-xs font-semibold text-brand-dark/70">No notifications yet</p>
                    <p className="text-[11px] text-brand-dark/45 mt-1">
                      Alerts for RFQs, quotes, and orders will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      type="button"
                      key={n.id}
                      onClick={() => {
                        if (!n.is_read) markAsRead(n.id);
                        if (n.link) navigate(n.link);
                        setNotifOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3.5 hover:bg-surface-subtle transition-colors flex items-start gap-3 ${
                        !n.is_read ? 'bg-brand-sage-soft/45' : ''
                      }`}
                    >
                      <div className="size-9 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center shrink-0 text-brand-mint-dark">
                        {n.type === 'order' ? (
                          <Package size={15} />
                        ) : n.type === 'rfq' ? (
                          <FileText size={15} />
                        ) : (
                          <Info size={15} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-brand-dark truncate">{n.title}</p>
                        <p className="text-xs text-brand-dark/65 mt-0.5 line-clamp-2 leading-relaxed">
                          {n.message}
                        </p>
                        <p className="font-mono text-[10px] text-brand-dark/45 mt-1">
                          {timeAgo(n.created_at)}
                        </p>
                      </div>
                      {!n.is_read && <span className="size-2 bg-brand-mint rounded-full mt-1.5 shrink-0" />}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Messages Shortcut */}
        <button
          type="button"
          onClick={() => navigate(`/dashboard/${role}/messages`)}
          aria-label="Open Messages"
          className="btn-tactile size-10 rounded-xl flex items-center justify-center text-brand-dark/65 hover:bg-surface-subtle hover:text-brand-dark relative"
        >
          <MessageSquare size={18} />
          {totalConversationsUnread > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-brand-navy border-2 border-white rounded-full font-mono text-[9px] text-white font-bold flex items-center justify-center tabular-nums">
              {totalConversationsUnread > 9 ? '9+' : totalConversationsUnread}
            </span>
          )}
        </button>

        {/* Profile Popover */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            className="btn-tactile flex items-center gap-2 p-1 pr-2 rounded-xl border border-transparent hover:border-brand-dark/10 hover:bg-surface-subtle"
          >
            <div className="size-8 rounded-lg bg-brand-navy text-brand-mint-bright font-display font-bold flex items-center justify-center text-xs overflow-hidden shrink-0">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={displayName} className="size-full object-cover" />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-semibold text-brand-dark truncate max-w-[130px] leading-tight">
                {displayName}
              </p>
              <p className="font-mono text-[9.5px] uppercase tracking-wider text-brand-dark/50">
                {role}
              </p>
            </div>
            <ChevronDown
              size={14}
              className={`hidden sm:block text-brand-dark/45 transition-transform duration-150 ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="popover-surface absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-brand-dark/12 py-1.5 z-[110]">
              <div className="px-4 py-2.5 border-b border-brand-dark/8">
                <p className="text-xs font-bold text-brand-dark truncate">{displayName}</p>
                <p className="text-[11px] text-brand-dark/55 truncate mt-0.5">{user?.email}</p>
              </div>
              <div className="p-1.5 flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/dashboard/settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 py-2 px-3 rounded-xl hover:bg-surface-subtle text-xs font-semibold text-brand-dark/80 transition-colors"
                >
                  <Settings size={14} className="text-brand-dark/50" /> Business Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/dashboard/profile');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 py-2 px-3 rounded-xl hover:bg-surface-subtle text-xs font-semibold text-brand-dark/80 transition-colors"
                >
                  <User size={14} className="text-brand-dark/50" /> Company Profile
                </button>
                <div className="h-px bg-brand-dark/8 my-1" />
                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    navigate('/');
                  }}
                  className="w-full flex items-center gap-2.5 py-2 px-3 rounded-xl hover:bg-red-50 text-xs font-semibold text-red-600 transition-colors"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
