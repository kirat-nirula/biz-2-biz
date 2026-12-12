import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  Star,
  FileSearch,
  Building2,
  MessageSquare,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useMessages } from '../../../hooks/useMessages';

const NavItem = ({ icon, label, to, badge, onClick }) => (
  <NavLink
    to={to}
    end={to === '/dashboard/seller' || to === '/dashboard/buyer'}
    onClick={onClick}
    className={({ isActive }) => `
      btn-tactile flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[13.5px] group
      ${
        isActive
          ? 'bg-brand-mint text-white font-semibold shadow-[0_8px_20px_-6px_rgba(0,179,134,0.45)]'
          : 'text-slate-300/85 hover:bg-white/8 hover:text-white'
      }
    `}
  >
    <span className="flex items-center gap-3 min-w-0">
      <span className="shrink-0 opacity-90">{icon}</span>
      <span className="truncate">{label}</span>
    </span>
    {badge > 0 && (
      <span className="px-2 py-0.5 font-mono text-[10px] font-bold rounded-full bg-white text-brand-navy tabular-nums shrink-0">
        {badge}
      </span>
    )}
  </NavLink>
);

const DynamicSidebar = ({ onClose }) => {
  const { profile, user, signOut } = useAuth();
  const { conversations } = useMessages();
  const navigate = useNavigate();

  const role = profile?.role === 'seller' ? 'seller' : 'buyer';
  const isSeller = role === 'seller';
  const unreadMessages = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);

  const sellerLinks = [
    { label: 'Overview', icon: <LayoutDashboard size={17} />, to: '/dashboard/seller' },
    { label: 'Product Catalog', icon: <Package size={17} />, to: '/dashboard/seller/products' },
    { label: 'Buyer Inquiries', icon: <ClipboardList size={17} />, to: '/dashboard/seller/inquiries' },
    { label: 'Fulfillment Orders', icon: <ShoppingCart size={17} />, to: '/dashboard/seller/orders' },
    { label: 'Customers', icon: <Users size={17} />, to: '/dashboard/seller/customers' },
    { label: 'Messages', icon: <MessageSquare size={17} />, to: '/dashboard/seller/messages', badge: unreadMessages },
  ];

  const buyerLinks = [
    { label: 'Overview', icon: <LayoutDashboard size={17} />, to: '/dashboard/buyer' },
    { label: 'Marketplace', icon: <Building2 size={17} />, to: '/dashboard/buyer/suppliers' },
    { label: 'Quotes & RFQs', icon: <FileSearch size={17} />, to: '/dashboard/buyer/rfqs' },
    { label: 'Purchase Orders', icon: <ShoppingCart size={17} />, to: '/dashboard/buyer/orders' },
    { label: 'Saved Wishlist', icon: <Star size={17} />, to: '/dashboard/buyer/wishlist' },
    { label: 'Messages', icon: <MessageSquare size={17} />, to: '/dashboard/buyer/messages', badge: unreadMessages },
  ];

  const links = isSeller ? sellerLinks : buyerLinks;
  const displayName = profile?.company_name || user?.email?.split('@')[0] || 'My Workspace';

  return (
    <div className="w-full h-full bg-brand-navy border-r border-white/10 flex flex-col overflow-y-auto ledger-scroll">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/8 shrink-0">
        <button
          type="button"
          onClick={() => {
            navigate(`/dashboard/${role}`);
            if (onClose) onClose();
          }}
          className="flex items-center gap-3 text-left group min-w-0"
        >
          <div className="size-9 rounded-xl bg-brand-darker border border-white/12 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 36 36" className="size-5" aria-hidden="true">
              {[7, 12, 17, 22, 27].map((y, idx) => (
                <rect
                  key={y}
                  x={idx === 0 || idx === 4 ? 8 : 4}
                  y={y}
                  width={idx === 0 || idx === 4 ? 20 : 28}
                  height="2.4"
                  rx="1.2"
                  fill={idx % 2 === 0 ? '#00c896' : '#d3ebe3'}
                />
              ))}
            </svg>
          </div>
          <div className="min-w-0">
            <span className="font-display font-extrabold text-white text-base tracking-tight block leading-none">
              BIZ 2 BIZ
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-brand-mint-bright block mt-1">
              {isSeller ? 'Seller Console' : 'Buyer Console'}
            </span>
          </div>
        </button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden size-9 flex items-center justify-center text-slate-400 hover:text-white bg-white/8 rounded-xl"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3.5 py-5 flex flex-col gap-1" aria-label="Main navigation">
        <p className="px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400/75 mb-1.5">
          Workspace
        </p>
        {links.map((link) => (
          <NavItem key={link.to} {...link} onClick={onClose} />
        ))}

        <div className="mt-6 pt-5 border-t border-white/8 flex flex-col gap-1">
          <p className="px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400/75 mb-1.5">
            Account
          </p>
          <NavItem
            label="Settings"
            icon={<Settings size={17} />}
            to="/dashboard/settings"
            onClick={onClose}
          />
          <button
            type="button"
            onClick={async () => {
              await signOut();
              navigate('/');
              if (onClose) onClose();
            }}
            className="btn-tactile flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[13.5px] text-slate-400 hover:bg-red-500/12 hover:text-red-300 mt-0.5 text-left"
          >
            <LogOut size={17} className="shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Organization Footer */}
      <div className="p-3.5 mt-auto border-t border-white/8 bg-brand-darker/50">
        <button
          type="button"
          onClick={() => {
            navigate('/dashboard/settings');
            if (onClose) onClose();
          }}
          className="btn-tactile w-full text-left p-2.5 rounded-xl bg-white/5 border border-white/8 hover:bg-white/10 flex items-center gap-3"
        >
          <div className="size-9 rounded-lg bg-brand-mint/18 border border-brand-mint/30 flex items-center justify-center text-brand-mint-bright font-display font-bold text-sm shrink-0 overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={displayName} className="size-full object-cover" />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <p className="text-xs font-semibold text-white truncate">{displayName}</p>
            <p className="font-mono text-[10px] text-slate-400 uppercase tracking-wider mt-0.5 inline-flex items-center gap-1 truncate">
              {profile?.verified && <ShieldCheck className="size-3 text-brand-mint-bright shrink-0" />}
              {profile?.verified ? 'GST Verified' : `${role} account`}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default DynamicSidebar;
