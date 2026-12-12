import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Trash2, Package, Building2, Tag } from 'lucide-react';
import { useWishlist } from '../../../hooks/useWishlist';
import { useRFQs } from '../../../hooks/useRFQs';
import { useToast } from '../../../contexts/ToastContext';
import { CardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import CreateRFQModal from '../../../components/dashboard/buyer/CreateRFQModal';
import { formatCurrency } from '../../../utils/exportCSV';

const WishlistGrid = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { items, loading, removeFromWishlist } = useWishlist();
  const { createRFQ } = useRFQs({ role: 'buyer' });
  const [removeTarget, setRemoveTarget] = useState(null);
  const [quoteProduct, setQuoteProduct] = useState(null);

  const handleRemove = async () => {
    if (!removeTarget) return;
    const { error } = await removeFromWishlist(removeTarget);
    if (error) toast.error('Failed to remove from wishlist.');
    else toast.success('Removed from saved wishlist.');
    setRemoveTarget(null);
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">
            Saved Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
            {loading ? 'Loading saved items...' : `${items.length} shortlisted item${items.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link
          to="/dashboard/buyer/suppliers"
          className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs self-start sm:self-auto"
        >
          <Building2 size={15} /> Browse Marketplace
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <div className="ledger-panel">
          <EmptyState
            icon="wishlist"
            title="No saved items yet"
            description="Shortlist industrial SKUs from the supplier marketplace for quick RFQ creation."
            actionLabel="Browse Marketplace"
            onAction={() => navigate('/dashboard/buyer/suppliers')}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item.id} className="ledger-panel card-lift overflow-hidden flex flex-col">
              <div className="w-full h-40 bg-surface-subtle relative overflow-hidden flex items-center justify-center border-b border-brand-dark/8">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="size-full object-cover" />
                ) : (
                  <Package size={32} className="text-brand-dark/25" />
                )}
                <button
                  type="button"
                  onClick={() => setRemoveTarget(item.id)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  className="btn-tactile absolute top-3 right-3 size-8 rounded-lg bg-white/95 border border-brand-dark/10 flex items-center justify-center text-brand-dark/55 hover:text-red-600 hover:border-red-200 hover:bg-red-50 shadow-xs"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="p-4 flex flex-col flex-1 gap-2">
                {item.category && (
                  <span className="inline-flex items-center gap-1 self-start font-mono text-[10px] font-semibold text-brand-mint-dark bg-brand-sage-soft px-2 py-0.5 rounded-md border border-brand-mint/20">
                    <Tag size={10} /> {item.category}
                  </span>
                )}
                <h3 className="font-display font-bold text-brand-dark text-base leading-snug">
                  {item.name}
                </h3>
                {item.description && (
                  <p className="text-xs text-brand-dark/60 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                )}

                <div className="mt-auto pt-3 border-t border-brand-dark/8 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-mono font-bold text-base text-brand-dark tabular-nums">
                      {formatCurrency(item.price)}
                    </p>
                    <p className="text-[11px] text-brand-dark/50">per {item.unit || 'unit'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuoteProduct(item)}
                    className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
                  >
                    <FileText size={13} />
                    Request Quote
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateRFQModal
        isOpen={Boolean(quoteProduct)}
        onClose={() => setQuoteProduct(null)}
        initialProduct={quoteProduct}
        onSubmit={async (payload) => {
          const res = await createRFQ(payload);
          if (res.error) toast.error(res.error);
          else toast.success(`RFQ sent for ${payload.product_name}.`);
          return res;
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemove}
        title="Remove from Wishlist?"
        message="This product will be removed from your saved list. You can save it again anytime."
        confirmLabel="Remove"
        variant="warning"
      />
    </div>
  );
};

export default WishlistGrid;
