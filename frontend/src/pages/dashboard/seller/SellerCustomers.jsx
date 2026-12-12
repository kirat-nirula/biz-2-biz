import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, ShoppingBag, Clock, X, MessageSquare } from 'lucide-react';
import { useOrders } from '../../../hooks/useOrders';
import { useMessages } from '../../../hooks/useMessages';
import { useToast } from '../../../contexts/ToastContext';
import { CardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/exportCSV';

const getTierStyle = (orderCount) => {
  if (orderCount >= 5) return 'bg-brand-navy text-white border-brand-navy';
  if (orderCount >= 2) return 'bg-sky-50 text-sky-800 border-sky-200';
  return 'bg-brand-sage-soft text-brand-mint-dark border-brand-mint/25';
};

const getTier = (orderCount) => {
  if (orderCount >= 5) return 'Enterprise';
  if (orderCount >= 2) return 'Repeat';
  return 'New';
};

const SellerCustomers = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { orders, loading } = useOrders({ role: 'seller' });
  const { startConversation } = useMessages();
  const [searchInput, setSearchInput] = useState('');

  const customers = useMemo(() => {
    const custMap = {};
    orders.forEach((order) => {
      if (!order.buyer_id) return;
      const buyerId = order.buyer_id;
      const name = order.buyer_company || 'Registered Buyer';
      if (!custMap[buyerId]) {
        custMap[buyerId] = {
          id: buyerId,
          name,
          location: order.shipping_address || null,
          orderCount: 0,
          totalSpend: 0,
          lastOrder: order.created_at,
        };
      }
      custMap[buyerId].orderCount += 1;
      custMap[buyerId].totalSpend += Number(order.total_price || 0);
      if (order.shipping_address && !custMap[buyerId].location) {
        custMap[buyerId].location = order.shipping_address;
      }
      if (new Date(order.created_at) > new Date(custMap[buyerId].lastOrder)) {
        custMap[buyerId].lastOrder = order.created_at;
      }
    });

    let result = Object.values(custMap).sort((a, b) => b.totalSpend - a.totalSpend);

    if (searchInput.trim()) {
      const q = searchInput.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.location && c.location.toLowerCase().includes(q))
      );
    }
    return result;
  }, [orders, searchInput]);

  const handleMessageCustomer = async (customer) => {
    const { conversation, error } = await startConversation({
      participantId: customer.id,
      participantName: customer.name,
      contextTag: `Customer · ${customer.orderCount} Order${customer.orderCount !== 1 ? 's' : ''}`,
    });
    if (error) {
      toast.error(error);
      return;
    }
    navigate('/dashboard/seller/messages', { state: { convId: conversation?.id } });
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">Customers</h1>
        <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
          {loading
            ? 'Loading accounts...'
            : `${customers.length} buyer account${customers.length !== 1 ? 's' : ''} derived from your order history`}
        </p>
      </div>

      <div className="flex items-center px-3.5 py-2.5 bg-white border border-brand-dark/12 rounded-xl focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors w-full sm:w-96">
        <Search size={16} className="text-brand-dark/40 mr-2.5 shrink-0" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by buyer company or location..."
          className="w-full bg-transparent outline-none text-sm font-medium text-brand-dark placeholder:text-brand-dark/40"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => setSearchInput('')}
            aria-label="Clear search"
            className="text-brand-dark/40 hover:text-brand-dark"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : customers.length === 0 ? (
        <div className="ledger-panel">
          <EmptyState
            icon="customers"
            title={searchInput ? 'No customers match your search' : 'No customers yet'}
            description={
              searchInput
                ? 'Try a different company name or location.'
                : 'Buyers who place purchase orders with your organization will appear here automatically.'
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {customers.map((customer) => {
            const tier = getTier(customer.orderCount);
            return (
              <div key={customer.id} className="ledger-panel card-lift p-5 flex flex-col gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="size-11 rounded-xl bg-brand-navy text-brand-mint-bright flex items-center justify-center font-display font-bold text-base shrink-0">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display font-bold text-brand-dark text-base leading-snug truncate">
                      {customer.name}
                    </h2>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold uppercase border ${getTierStyle(
                        customer.orderCount
                      )}`}
                    >
                      {tier}
                    </span>
                  </div>
                </div>

                {customer.location && (
                  <div className="flex items-center gap-2 text-xs text-brand-dark/65 font-medium">
                    <MapPin size={14} className="text-brand-dark/40 shrink-0" />
                    <span className="truncate">{customer.location}</span>
                  </div>
                )}

                <div className="mt-auto pt-4 border-t border-brand-dark/8 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-brand-dark/75">
                    <ShoppingBag size={14} className="text-brand-mint-dark" />
                    <span className="font-mono tabular-nums">
                      {customer.orderCount} order{customer.orderCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-brand-mint-dark text-sm tabular-nums">
                    {formatCurrency(customer.totalSpend)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-brand-dark/50">
                    <Clock size={12} /> Last: {formatDate(customer.lastOrder)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleMessageCustomer(customer)}
                    className="btn-tactile px-3 py-1.5 rounded-xl bg-brand-navy hover:bg-brand-darker text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <MessageSquare size={12} className="text-brand-mint-bright" /> Message
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SellerCustomers;
