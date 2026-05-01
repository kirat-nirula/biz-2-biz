import React from 'react';
import { PackageOpen, FileSearch, Users, ShoppingBag, Star, Inbox } from 'lucide-react';

const iconMap = {
  products: <PackageOpen size={40} strokeWidth={1.5} />,
  orders: <ShoppingBag size={40} strokeWidth={1.5} />,
  rfqs: <FileSearch size={40} strokeWidth={1.5} />,
  customers: <Users size={40} strokeWidth={1.5} />,
  wishlist: <Star size={40} strokeWidth={1.5} />,
  default: <Inbox size={40} strokeWidth={1.5} />,
};

const EmptyState = ({ icon = 'default', title = 'No data yet', description = '', actionLabel, onAction, className = '' }) => (
  <div className={`flex flex-col items-center justify-center py-16 px-6 text-center ${className}`}>
    <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-5 shadow-sm">
      {iconMap[icon] || iconMap.default}
    </div>
    <h3 className="text-lg font-bold text-slate-700 mb-1">{title}</h3>
    {description && <p className="text-sm text-slate-500 max-w-sm font-medium">{description}</p>}
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="mt-5 px-5 py-2.5 rounded-full bg-brand-mint text-white font-bold text-sm shadow-md hover:bg-brand-mint/90 transition-all hover:-translate-y-0.5"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
