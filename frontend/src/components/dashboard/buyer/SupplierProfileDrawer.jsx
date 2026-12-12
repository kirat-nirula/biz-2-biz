import React, { useMemo, useState } from 'react';
import {
  MapPin,
  ShieldCheck,
  Star,
  Package,
  Heart,
  FileText,
  Check,
  Copy,
  Send,
  MessageSquarePlus,
} from 'lucide-react';
import { useProducts, getProductStatus } from '../../../hooks/useProducts';
import { useReviews } from '../../../hooks/useReviews';
import { useWishlist } from '../../../hooks/useWishlist';
import { useToast } from '../../../contexts/ToastContext';
import { formatCurrency, timeAgo } from '../../../utils/exportCSV';
import Drawer from '../../ui/Drawer';
import StatusBadge from '../../ui/StatusBadge';

const StarRow = ({ rating, size = 14 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={
          star <= Math.round(rating)
            ? 'text-amber-400 fill-amber-400'
            : 'text-brand-dark/15 fill-brand-dark/10'
        }
      />
    ))}
  </div>
);

const SupplierProfileDrawerContent = ({ supplier, onClose, onRequestQuote }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('products');
  const [copiedGst, setCopiedGst] = useState(false);
  const [wishBusyId, setWishBusyId] = useState('');
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { products, loading: productsLoading } = useProducts();
  const {
    reviews,
    loading: reviewsLoading,
    averageRating,
    reviewCount,
    ratingBreakdown,
    addReview,
  } = useReviews(supplier.id);
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const activeProducts = useMemo(() => {
    return products.filter(
      (p) =>
        (p.seller_id === supplier.id || p.supplier_id === supplier.id) &&
        p.status !== 'paused' &&
        Number(p.stock) > 0
    );
  }, [products, supplier.id]);

  const handleCopyGst = async () => {
    if (!supplier.gst_number) return;
    try {
      await navigator.clipboard.writeText(supplier.gst_number);
      setCopiedGst(true);
      toast.success('GSTIN copied to clipboard');
      setTimeout(() => setCopiedGst(false), 1800);
    } catch {
      toast.info(`GSTIN: ${supplier.gst_number}`);
    }
  };

  const handleToggleWishlist = async (product) => {
    setWishBusyId(product.id);
    const existing = wishlist.find((w) => w.product_id === product.id);
    if (existing) {
      const { error } = await removeFromWishlist(existing.id);
      if (error) toast.error('Failed to update wishlist');
      else toast.info(`Removed "${product.name}" from wishlist`);
    } else {
      const { error } = await addToWishlist(product);
      if (error) toast.error(error);
      else toast.success(`Saved "${product.name}" to wishlist`);
    }
    setWishBusyId('');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    const { error } = await addReview({
      seller_id: supplier.id,
      rating: newRating,
      comment: newComment,
    });
    setSubmittingReview(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success('Review published.');
    setNewComment('');
    setNewRating(5);
    setReviewFormOpen(false);
  };

  return (
    <Drawer
      isOpen={Boolean(supplier)}
      onClose={onClose}
      headerContent={
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="size-14 rounded-2xl bg-brand-navy text-brand-mint-bright flex items-center justify-center font-display font-bold text-xl shrink-0 overflow-hidden">
            {supplier.avatar_url ? (
              <img
                src={supplier.avatar_url}
                alt={supplier.company_name}
                className="size-full object-cover"
              />
            ) : (
              supplier.company_name?.charAt(0)
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-bold text-lg text-brand-dark truncate">
                {supplier.company_name}
              </h2>
              {supplier.verified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-sage-soft border border-brand-mint/25 text-brand-mint-dark font-mono text-[10px] font-semibold">
                  <ShieldCheck size={12} /> Verified
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-brand-dark/60 font-medium">
              {supplier.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} className="text-brand-dark/40" />
                  {supplier.location}
                </span>
              )}
              {supplier.gst_number && (
                <button
                  type="button"
                  onClick={handleCopyGst}
                  title="Copy GSTIN"
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-brand-mint-dark bg-brand-sage-soft hover:bg-brand-sage px-2 py-0.5 rounded-md border border-brand-mint/20 transition-colors"
                >
                  <span>GSTIN {supplier.gst_number}</span>
                  {copiedGst ? <Check size={11} /> : <Copy size={11} />}
                </button>
              )}
            </div>
          </div>
        </div>
      }
      footer={
        <>
          <span className="text-xs text-brand-dark/60 font-medium">
            Need custom specs or volume pricing?
          </span>
          <button
            type="button"
            onClick={() => onRequestQuote(supplier, null)}
            className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-navy hover:bg-brand-darker text-white text-xs font-semibold shadow-xs"
          >
            <Send size={14} className="text-brand-mint-bright" />
            Send Custom RFQ
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Bio & Categories */}
        {(supplier.bio || supplier.categories?.length > 0) && (
          <div className="flex flex-col gap-2.5">
            {supplier.bio && (
              <p className="text-sm text-brand-dark/70 leading-relaxed">{supplier.bio}</p>
            )}
            {supplier.categories?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {supplier.categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2.5 py-1 rounded-lg bg-surface-subtle border border-brand-dark/8 text-brand-dark/70 font-mono text-[10.5px] font-semibold"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Rating Summary */}
        <div className="rounded-xl bg-surface-subtle border border-brand-dark/8 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="px-4 py-2.5 rounded-xl bg-white border border-brand-dark/10 text-center min-w-[74px]">
              <div className="font-display font-bold text-2xl text-brand-dark tabular-nums leading-none">
                {reviewCount > 0 ? averageRating.toFixed(1) : '—'}
              </div>
              <div className="font-mono text-[10px] font-semibold text-brand-dark/45 uppercase mt-1">
                {reviewCount > 0 ? 'of 5.0' : 'Unrated'}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <StarRow rating={averageRating} size={15} />
              <p className="text-xs font-semibold text-brand-dark/75">
                {reviewsLoading
                  ? 'Loading ratings...'
                  : `${reviewCount} buyer review${reviewCount !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-44 flex flex-col gap-1">
            {[5, 4, 3].map((star) => {
              const count = ratingBreakdown[star] || 0;
              const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 font-mono text-[11px] text-brand-dark/60">
                  <span className="w-4 text-right">{star}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-brand-dark/10 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-5 text-right tabular-nums text-brand-dark/45">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-2 border-b border-brand-dark/10">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'products'
                ? 'border-brand-mint text-brand-mint-dark'
                : 'border-transparent text-brand-dark/55 hover:text-brand-dark'
            }`}
          >
            <Package size={14} />
            Active Products
            <span className="px-1.5 py-0.5 rounded-md font-mono text-[10.5px] bg-surface-muted text-brand-dark/70 tabular-nums">
              {activeProducts.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'reviews'
                ? 'border-brand-mint text-brand-mint-dark'
                : 'border-transparent text-brand-dark/55 hover:text-brand-dark'
            }`}
          >
            <Star size={14} />
            Reviews
            <span className="px-1.5 py-0.5 rounded-md font-mono text-[10.5px] bg-surface-muted text-brand-dark/70 tabular-nums">
              {reviewCount}
            </span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'products' ? (
          productsLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2].map((idx) => (
                <div key={idx} className="h-28 rounded-xl bg-brand-dark/6 animate-pulse" />
              ))}
            </div>
          ) : activeProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-brand-dark/15 bg-surface-subtle p-8 text-center flex flex-col items-center gap-1.5">
              <Package size={24} className="text-brand-dark/35 mb-1" />
              <p className="text-sm font-semibold text-brand-dark">No active SKUs listed</p>
              <p className="text-xs text-brand-dark/55 max-w-xs">
                Send a custom RFQ directly to {supplier.company_name} for availability and pricing.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activeProducts.map((product) => {
                const isSaved = wishlist.some((w) => w.product_id === product.id);
                const stockStatus = getProductStatus(product.stock);

                return (
                  <div
                    key={product.id}
                    className="ledger-panel p-4 flex flex-col gap-3 hover:border-brand-mint/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-surface-subtle border border-brand-dark/8 text-brand-dark/65 font-mono text-[10px] font-semibold">
                            {product.category}
                          </span>
                          <StatusBadge
                            status={stockStatus}
                            label={`${stockStatus} · ${product.stock} ${product.unit || 'unit'}s`}
                          />
                        </div>
                        <h3 className="font-display font-bold text-brand-dark text-sm sm:text-base">
                          {product.name}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-base text-brand-mint-dark tabular-nums">
                          {formatCurrency(product.price)}
                        </div>
                        <div className="text-[11px] font-medium text-brand-dark/45">
                          per {product.unit || 'unit'}
                        </div>
                      </div>
                    </div>

                    {product.description && (
                      <p className="text-xs text-brand-dark/60 leading-relaxed">{product.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-brand-dark/8">
                      <button
                        type="button"
                        onClick={() => handleToggleWishlist(product)}
                        disabled={wishBusyId === product.id}
                        className={`btn-tactile px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${
                          isSaved
                            ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            : 'bg-surface-subtle text-brand-dark/75 border-brand-dark/10 hover:bg-surface-muted'
                        }`}
                      >
                        <Heart size={13} className={isSaved ? 'fill-rose-500 text-rose-500' : ''} />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestQuote(supplier, product)}
                        className="btn-tactile ml-auto px-3.5 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                      >
                        <FileText size={13} />
                        Request Quote
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-brand-dark/60">Buyer Reviews</p>
              <button
                type="button"
                onClick={() => setReviewFormOpen((prev) => !prev)}
                className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-surface-muted border border-brand-dark/10 text-brand-dark text-xs font-semibold"
              >
                <MessageSquarePlus size={14} />
                {reviewFormOpen ? 'Cancel' : 'Write Review'}
              </button>
            </div>

            {reviewFormOpen && (
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-xl bg-surface-subtle border border-brand-dark/10 p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-dark">Your Rating</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className="btn-tactile p-0.5"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          size={19}
                          className={
                            star <= newRating ? 'text-amber-400 fill-amber-400' : 'text-brand-dark/20'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share delivery reliability, quality, or pricing experience..."
                  rows={3}
                  className="ledger-input bg-white resize-none text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-tactile self-end px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold disabled:opacity-60"
                >
                  {submittingReview ? 'Submitting...' : 'Publish Review'}
                </button>
              </form>
            )}

            {reviewsLoading ? (
              <div className="h-24 rounded-xl bg-brand-dark/6 animate-pulse" />
            ) : reviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-brand-dark/15 bg-surface-subtle p-8 text-center">
                <p className="text-sm font-semibold text-brand-dark">No reviews yet</p>
                <p className="text-xs text-brand-dark/55 mt-1">
                  Be the first buyer to review {supplier.company_name}.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="ledger-panel p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-brand-dark">
                        {rev.reviewer_name || 'Verified Buyer'}
                      </span>
                      <span className="font-mono text-[10.5px] text-brand-dark/45">
                        {timeAgo(rev.created_at)}
                      </span>
                    </div>
                    <StarRow rating={rev.rating} size={13} />
                    {rev.comment && (
                      <p className="text-xs text-brand-dark/70 leading-relaxed">{rev.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
};

const SupplierProfileDrawer = ({ supplier, onClose, onRequestQuote }) => {
  if (!supplier) return null;
  return (
    <SupplierProfileDrawerContent
      key={supplier.id}
      supplier={supplier}
      onClose={onClose}
      onRequestQuote={onRequestQuote}
    />
  );
};

export default SupplierProfileDrawer;
