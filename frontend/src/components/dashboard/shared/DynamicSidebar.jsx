import React from 'react';
import { NavLink } from 'react-router-dom';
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
  X,
  Zap
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

const NavItem = ({ icon, label, to, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) => `
      flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 group
      ${isActive 
        ? 'bg-brand-mint text-white shadow-lg shadow-brand-mint/20' 
        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}
    `}
  >
    <span className="group-hover:scale-110 transition-transform">
      {icon}
    </span>
    {label}
  </NavLink>
);

const DynamicSidebar = ({ onClose }) => {
  const { profile, signOut } = useAuth();
  const role = profile?.role || 'seller';
  const isSeller = role === 'seller';

  const sellerLinks = [
    { label: 'Overview', icon: <LayoutDashboard size={20} />, to: '/dashboard/seller' },
    { label: 'Products', icon: <Package size={20} />, to: '/dashboard/seller/products' },
    { label: 'Inquiries', icon: <ClipboardList size={20} />, to: '/dashboard/seller/inquiries' },
    { label: 'Orders', icon: <ShoppingCart size={20} />, to: '/dashboard/seller/orders' },
    { label: 'Customers', icon: <Users size={20} />, to: '/dashboard/seller/customers' },
  ];

  const buyerLinks = [
    { label: 'Overview', icon: <LayoutDashboard size={20} />, to: '/dashboard/buyer' },
    { label: 'Marketplace', icon: <Building2 size={20} />, to: '/dashboard/buyer/suppliers' },
    { label: 'Quotes', icon: <FileSearch size={20} />, to: '/dashboard/buyer/rfqs' },
    { label: 'My Orders', icon: <ShoppingCart size={20} />, to: '/dashboard/buyer/orders' },
    { label: 'Wishlist', icon: <Star size={20} />, to: '/dashboard/buyer/wishlist' },
  ];

  const links = isSeller ? sellerLinks : buyerLinks;

  return (
    <div className="w-full h-full bg-slate-900 border-r border-white/5 flex flex-col shadow-2xl overflow-y-auto scrollbar-hide">
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-8 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-mint to-blue-500 flex items-center justify-center text-white font-black shadow-lg shadow-brand-mint/20">
            <Zap size={20} fill="currentColor" />
          </div>
          <span className="text-white font-black text-xl tracking-tighter">ANTIGRAVITY</span>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="lg:hidden p-2 text-slate-500 hover:text-white transition-colors bg-white/5 rounded-lg"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-8 flex flex-col gap-1">
        <p className="px-4 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 opacity-50">Operations</p>
        {links.map((link, idx) => (
          <NavItem key={idx} {...link} onClick={onClose} />
        ))}

        <div className="mt-8 flex flex-col gap-1 pt-8 border-t border-white/5">
          <p className="px-4 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 opacity-50">Account</p>
          <NavItem 
            label="Settings" 
            icon={<Settings size={20} />} 
            to="/dashboard/settings" 
            onClick={onClose} 
          />
          <button
            onClick={() => { signOut(); if (onClose) onClose(); }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm text-slate-400 transition-all duration-300 hover:bg-red-500/10 hover:text-red-400 mt-1 group"
          >
            <LogOut size={20} className="text-slate-500 group-hover:text-red-400 transition-colors" />
            Sign Out
          </button>
        </div>
      </nav>

      {/* Profile Preview */}
      <div className="p-4 mt-auto border-t border-white/5 bg-slate-950/30">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3 group relative cursor-pointer hover:bg-white/10 transition-all">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold border border-white/10">
            {profile?.company_name?.[0] || 'A'}
          </div>
          <div className="flex flex-col min-w-0">
            <p className="text-sm font-bold text-white truncate leading-tight group-hover:text-brand-mint transition-colors">
              {profile?.company_name || 'Acme Corp'}
            </p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
              {role} Account
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicSidebar;
