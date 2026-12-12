import React from 'react';
import { PackageOpen, FileSearch, Users, ShoppingBag, Star, Inbox, Plus } from 'lucide-react';

const iconMap = {
  products: <PackageOpen size={26} strokeWidth={1.6} />,
  orders: <ShoppingBag size={26} strokeWidth={1.6} />,
  rfqs: <FileSearch size={26} strokeWidth={1.6} />,
  customers: <Users size={26} strokeWidth={1.6} />,
  wishlist: <Star size={26} strokeWidth={1.6} />,
  default: <Inbox size={26} strokeWidth={1.6} />,
};

const EmptyState = ({
  icon = 'default',
  title = 'Nothing here yet',
  description = '',
  actionLabel,
  onAction,
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center py-14 px-6 text-center ${className}`}>
    <div className="size-14 rounded-2xl bg-surface-subtle border border-brand-dark/10 flex items-center justify-center text-brand-dark/45 mb-4">
      {iconMap[icon] || iconMap.default}
    </div>
    <h3 className="font-display font-bold text-base text-brand-dark">{title}</h3>
    {description && (
      <p className="text-xs sm:text-sm text-brand-dark/60 max-w-sm mt-1.5 leading-relaxed">
        {description}
      </p>
    )}
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="btn-tactile mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white font-semibold text-xs shadow-xs"
      >
        <Plus size={15} />
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
