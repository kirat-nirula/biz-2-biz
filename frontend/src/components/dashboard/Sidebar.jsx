import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, Users, FileText, Building, 
  ShieldAlert, CreditCard, Settings, HelpCircle, Share2, 
  Package, ShoppingCart, Heart, Activity
} from 'lucide-react';

const NavItem = ({ icon, label, to, badge }) => (
  <NavLink
    to={to}
    end={to.endsWith('/seller') || to.endsWith('/buyer')} // only exact match for root dashboard routes
    className={({ isActive }) => `flex items-center justify-between w-full px-3 py-2.5 rounded-xl transition-all duration-200 group ${
      isActive ? 'bg-white shadow-sm border border-slate-100 text-brand-dark' : 'text-slate-500 hover:bg-white/50 hover:text-slate-800 border border-transparent'
    }`}
  >
    {({ isActive }) => (
      <>
        <div className="flex items-center gap-3">
          <div className={`${isActive ? 'text-brand-mint' : 'text-slate-400 group-hover:text-brand-mint'}`}>
            {icon}
          </div>
          <span className="text-sm font-medium">{label}</span>
        </div>
        {badge && (
          <span className="px-2 py-0.5 rounded-full bg-brand-mint text-[10px] font-bold text-white shadow-sm">
            {badge}
          </span>
        )}
      </>
    )}
  </NavLink>
);

const Sidebar = () => {
  const { profile } = useAuth();
  const isSeller = profile?.role === 'seller';

  return (
    <aside className="w-64 border-r border-slate-200/50 bg-white/40 backdrop-blur-xl flex flex-col hidden md:flex shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-dark text-brand-mint flex items-center justify-center font-bold shadow-md">
          <Share2 className="w-5 h-5" />
        </div>
        <span className="font-bold text-slate-800 text-lg tracking-tight">Marketplace.</span>
      </div>
      
      <nav className="flex-1 px-4 py-4 flex flex-col gap-1 overflow-y-auto">
        <div className="mb-2 px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Overview</div>
        
        {isSeller ? (
          <>
            <NavItem icon={<LayoutDashboard size={18}/>} label="Dashboard" to="/dashboard/seller" />
            <NavItem icon={<Package size={18}/>} label="Products" to="/dashboard/seller/products" />
            <NavItem icon={<FileText size={18}/>} label="Inquiries (RFQs)" to="/dashboard/seller/inquiries" badge="New" />
            <NavItem icon={<ShoppingCart size={18}/>} label="Orders" to="/dashboard/seller/orders" />
            <NavItem icon={<Users size={18}/>} label="Customers" to="/dashboard/seller/customers" />
          </>
        ) : (
          <>
            <NavItem icon={<LayoutDashboard size={18}/>} label="Dashboard" to="/dashboard/buyer" />
            <NavItem icon={<Heart size={18}/>} label="Wishlist" to="/dashboard/buyer/wishlist" />
            <NavItem icon={<FileText size={18}/>} label="Sent RFQs" to="/dashboard/buyer/rfqs" />
            <NavItem icon={<ShoppingCart size={18}/>} label="Purchase History" to="/dashboard/buyer/orders" />
            <NavItem icon={<Building size={18}/>} label="Vendors" to="/dashboard/buyer/suppliers" />
          </>
        )}
        
        <div className="mt-6 mb-2 px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">System</div>
        <NavItem icon={<ShieldAlert size={18}/>} label="Risk Scan" to="/dashboard/risk" badge="New" />
        <NavItem icon={<CreditCard size={18}/>} label="Billing" to="/dashboard/billing" />
        <NavItem icon={<Settings size={18}/>} label="Settings" to="/dashboard/settings" />
        <NavItem icon={<HelpCircle size={18}/>} label="Support" to="/dashboard/support" />
      </nav>
      
      <div className="p-4 border-t border-slate-200/50 text-xs text-slate-400">
        <span>&copy; 2026 Marketplace</span>
      </div>
    </aside>
  );
};
export default Sidebar;
