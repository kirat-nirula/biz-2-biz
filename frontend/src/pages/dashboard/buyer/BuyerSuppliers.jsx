import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, ShieldCheck, Star, MessageSquare, ChevronRight, Filter, X } from 'lucide-react';
import { useProfile } from '../../../hooks/useProfile';
import { useReviews } from '../../../hooks/useReviews';
import { useRFQs } from '../../../hooks/useRFQs';
import { useMessages } from '../../../hooks/useMessages';
import { useToast } from '../../../contexts/ToastContext';
import { CardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import SupplierProfileDrawer from '../../../components/dashboard/buyer/SupplierProfileDrawer';
import CreateRFQModal from '../../../components/dashboard/buyer/CreateRFQModal';

const SupplierCard = ({ supplier, ratingStats, onViewProfile, onMessage }) => {
  const avg = ratingStats?.count > 0 ? ratingStats.average.toFixed(1) : '—';
  const count = ratingStats?.count ?? 0;
  const tags = supplier.categories || [];

  return (
    <div className="ledger-panel card-lift p-5 flex flex-col gap-4">
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="size-12 rounded-xl bg-brand-navy text-brand-mint-bright flex items-center justify-center font-display font-bold text-lg shrink-0 overflow-hidden">
            {supplier.avatar_url ? (
              <img src={supplier.avatar_url} alt={supplier.company_name} className="size-full object-cover" />
            ) : (
              supplier.company_name?.charAt(0)
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display font-bold text-brand-dark text-base leading-tight truncate">
                {supplier.company_name}
              </h3>
              {supplier.verified && <ShieldCheck size={16} className="text-brand-mint shrink-0" />}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-brand-dark/55 mt-1">
              {supplier.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} /> {supplier.location}
                </span>
              )}
              {supplier.gst_number && (
                <span className="font-mono text-[10px] font-semibold text-brand-mint-dark bg-brand-sage-soft px-1.5 py-0.5 rounded border border-brand-mint/20">
                  GSTIN {supplier.gst_number}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-1 text-amber-500 font-mono font-bold text-xs tabular-nums">
            <Star size={13} className="fill-amber-400 text-amber-400" /> {avg}
          </div>
          <span className="text-[10.5px] text-brand-dark/45 font-medium">
            {count} review{count !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {supplier.bio && (
        <p className="text-xs text-brand-dark/65 line-clamp-2 leading-relaxed">{supplier.bio}</p>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md bg-surface-subtle border border-brand-dark/8 font-mono text-[10px] font-semibold text-brand-dark/65"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-4 border-t border-brand-dark/8 flex gap-2.5">
        <button
          type="button"
          onClick={() => onMessage(supplier)}
          className="btn-tactile flex-1 py-2.5 bg-surface-subtle text-brand-dark/80 rounded-xl text-xs font-semibold border border-brand-dark/10 hover:bg-surface-muted flex items-center justify-center gap-1.5"
        >
          <MessageSquare size={14} /> Message
        </button>
        <button
          type="button"
          onClick={() => onViewProfile(supplier)}
          className="btn-tactile flex-1 py-2.5 bg-brand-mint hover:bg-brand-mint-dark text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5"
        >
          View Catalog <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

const BuyerSuppliers = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { fetchSellerProfiles } = useProfile();
  const { getSellerRating } = useReviews();
  const { createRFQ } = useRFQs({ role: 'buyer' });
  const { startConversation } = useMessages();

  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [rfqModalState, setRfqModalState] = useState({ open: false, sellerId: '', product: null });

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      const { data, error } = await fetchSellerProfiles(searchQuery);
      if (!active) return;
      if (error) toast.error('Failed to load suppliers.');
      else setSuppliers(data || []);
      setLoading(false);
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, fetchSellerProfiles, toast]);

  const availableCategories = useMemo(() => {
    const set = new Set();
    suppliers.forEach((s) => (s.categories || []).forEach((c) => set.add(c)));
    return Array.from(set);
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      if (verifiedOnly && !s.verified) return false;
      if (selectedCategory && !(s.categories || []).includes(selectedCategory)) return false;
      return true;
    });
  }, [suppliers, verifiedOnly, selectedCategory]);

  const handleRequestQuote = (supplier, product = null) => {
    setRfqModalState({
      open: true,
      sellerId: supplier?.id || '',
      product,
    });
  };

  const handleCreateRFQ = async (rfqData) => {
    const res = await createRFQ(rfqData);
    if (res.error) {
      toast.error(`Failed to submit RFQ: ${res.error}`);
    } else {
      toast.success('RFQ submitted to supplier.');
      setRfqModalState({ open: false, sellerId: '', product: null });
    }
    return res;
  };

  const handleMessageSupplier = async (supplier) => {
    const { conversation, error } = await startConversation({
      participantId: supplier.id,
      participantName: supplier.company_name,
      contextTag: `Direct Inquiry${supplier.categories?.[0] ? ` · ${supplier.categories[0]}` : ''}`,
    });
    if (error) {
      toast.error(error);
      return;
    }
    navigate('/dashboard/buyer/messages', { state: { convId: conversation?.id } });
  };

  const activeFilterCount = (verifiedOnly ? 1 : 0) + (selectedCategory ? 1 : 0);

  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">Marketplace</h1>
        <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
          Browse registered suppliers, inspect product catalogs, and request bulk quotes
        </p>
      </div>

      {/* Directory Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center px-3.5 py-2.5 bg-white border border-brand-dark/12 rounded-xl focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors">
            <Search size={17} className="text-brand-dark/40 mr-2.5 shrink-0" />
            <input
              type="text"
              placeholder="Search suppliers by company name, category, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-medium text-brand-dark placeholder:text-brand-dark/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-brand-dark/40 hover:text-brand-dark"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            className={`btn-tactile inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold shrink-0 ${
              filterOpen || activeFilterCount > 0
                ? 'bg-brand-navy text-white border-brand-navy'
                : 'bg-white text-brand-dark/80 border-brand-dark/12 hover:bg-surface-subtle'
            }`}
          >
            <Filter size={15} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-brand-mint text-white font-mono text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {filterOpen && (
          <div className="ledger-panel p-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVerifiedOnly((prev) => !prev)}
              className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${
                verifiedOnly
                  ? 'bg-brand-mint text-white border-brand-mint'
                  : 'bg-surface-subtle text-brand-dark/75 border-brand-dark/10 hover:bg-surface-muted'
              }`}
            >
              <ShieldCheck size={14} /> GST Verified Only
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory((prev) => (prev === cat ? '' : cat))}
                className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  selectedCategory === cat
                    ? 'bg-brand-navy text-white border-brand-navy'
                    : 'bg-surface-subtle text-brand-dark/75 border-brand-dark/10 hover:bg-surface-muted'
                }`}
              >
                {cat}
              </button>
            ))}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setVerifiedOnly(false);
                  setSelectedCategory('');
                }}
                className="ml-auto text-xs font-semibold text-brand-mint-dark hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredSuppliers.length === 0 ? (
        <div className="ledger-panel">
          <EmptyState
            icon="customers"
            title={searchQuery || activeFilterCount > 0 ? 'No suppliers match your filters' : 'No registered suppliers yet'}
            description={
              searchQuery || activeFilterCount > 0
                ? 'Try clearing your search or filter selections.'
                : 'Registered seller accounts will appear here automatically as suppliers join the platform.'
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSuppliers.map((supplier) => (
            <SupplierCard
              key={supplier.id}
              supplier={supplier}
              ratingStats={getSellerRating(supplier.id)}
              onViewProfile={setSelectedSupplier}
              onMessage={handleMessageSupplier}
            />
          ))}
        </div>
      )}

      <SupplierProfileDrawer
        supplier={selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        onRequestQuote={handleRequestQuote}
      />

      <CreateRFQModal
        isOpen={rfqModalState.open}
        onClose={() => setRfqModalState({ open: false, sellerId: '', product: null })}
        onSubmit={handleCreateRFQ}
        initialSellerId={rfqModalState.sellerId}
        initialProduct={rfqModalState.product}
      />
    </div>
  );
};

export default BuyerSuppliers;
