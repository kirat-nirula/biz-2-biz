import React, { useState } from 'react';
import { ShoppingCart, Star, MessageSquare, Trash2, Package } from 'lucide-react';
import { useWishlist } from '../../../hooks/useWishlist';
import { useToast } from '../../../contexts/ToastContext';
import { CardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { formatCurrency } from '../../../utils/exportCSV';

const WishlistGrid = () => {
  const toast = useToast();
  const { items, loading, removeFromWishlist } = useWishlist();
  const [removeTarget, setRemoveTarget] = useState(null);

  const handleRemove = async () => {
    if (!removeTarget) return;
    const { error } = await removeFromWishlist(removeTarget);
    if (error) toast.error('Failed to remove from wishlist');
    else toast.success('Removed from saved products');
    setRemoveTarget(null);
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Saved Products</h1>
        <p className="text-slate-500 font-medium">
          {loading ? 'Loading...' : `${items.length} item${items.length !== 1 ? 's' : ''} in your curated list`}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon="wishlist"
          title="No saved products yet"
          description="Browse suppliers and save products you're interested in for quick access later."
          actionLabel="Browse Suppliers"
          onAction={() => window.location.href = '/dashboard/buyer/suppliers'}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const product = item.product || {};
            const seller = product.seller || {};
            return (
              <div key={item.id} className="glass-card !border-white/80 p-4 !rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col group">
                {/* Image */}
                <div className="w-full h-48 rounded-xl bg-slate-100 border border-slate-200 mb-4 relative overflow-hidden flex items-center justify-center">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package size={32} className="text-slate-300" />
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); setRemoveTarget(item.product_id); }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-red-400 cursor-pointer shadow-sm hover:bg-red-50 hover:text-red-500 hover:scale-110 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                  {seller.verified && (
                    <div className="absolute top-3 left-3 bg-brand-mint/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-bold text-white uppercase">
                      Verified
                    </div>
                  )}
                </div>

                <div className="flex flex-col flex-1">
                  <span className="text-xs font-bold text-brand-mint uppercase tracking-wider mb-1">{seller.company_name || 'Supplier'}</span>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2">{product.name || 'Product'}</h3>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <span className="font-extrabold text-slate-700">{formatCurrency(product.price)}/{product.unit || 'unit'}</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 w-full">
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-brand-light border border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:border-brand-mint hover:text-brand-mint transition-colors">
                    <MessageSquare size={14} />
                    <span>Inquire</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-slate-800 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-slate-900 transition-colors">
                    <ShoppingCart size={14} />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemove}
        title="Remove from Wishlist?"
        message="This product will be removed from your saved list."
        confirmLabel="Remove"
        variant="warning"
      />
    </div>
  );
};

export default WishlistGrid;
