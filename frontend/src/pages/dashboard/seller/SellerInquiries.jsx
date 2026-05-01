import React, { useState } from 'react';
import { MoreHorizontal, MessageSquare, Check, X, Clock, Send } from 'lucide-react';
import { useRFQs } from '../../../hooks/useRFQs';
import { useToast } from '../../../contexts/ToastContext';
import QuoteReplyModal from '../../../components/dashboard/seller/QuoteReplyModal';
import { KanbanCardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import { timeAgo, formatCurrency } from '../../../utils/exportCSV';

const KanbanColumn = ({ title, status, items, onMove, onReply, loading }) => {
  const columnColors = {
    new: 'border-t-blue-400',
    review: 'border-t-orange-400',
    quoted: 'border-t-brand-mint',
    rejected: 'border-t-red-400',
  };

  return (
    <div className="flex flex-col gap-4 min-w-[280px] w-full">
      <div className={`flex items-center justify-between pb-2 border-b-2 ${columnColors[status] || 'border-b-slate-200'}`}>
        <h3 className="font-bold text-slate-700 capitalize flex items-center gap-2">
          {title}
          <span className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full">{items.length}</span>
        </h3>
      </div>

      <div className="flex flex-col gap-3 min-h-[150px] rounded-xl">
        {loading ? (
          <>
            <KanbanCardSkeleton />
            <KanbanCardSkeleton />
          </>
        ) : items.length === 0 ? (
          <div className="h-24 border-2 border-dashed border-slate-200/60 rounded-xl flex items-center justify-center text-xs font-medium text-slate-400">
            No items
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} className="glass-card p-4 !rounded-xl border border-white/80 shadow-sm hover:shadow-md transition-shadow group flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-brand-mint bg-brand-mint/10 px-2 py-0.5 rounded border border-brand-mint/20">{item.id}</span>
                <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                  <Clock size={10} /> {timeAgo(item.created_at)}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 text-sm leading-tight mb-1">{item.buyer_company || 'Buyer'}</h4>
                <p className="text-xs text-slate-500 font-medium">{item.quantity}x {item.product_name}</p>
                {item.description && (
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                )}
              </div>

              {/* Show quote info if quoted */}
              {item.quoted_price && (
                <div className="bg-brand-mint/5 border border-brand-mint/20 rounded-lg px-3 py-2">
                  <p className="text-xs font-bold text-brand-mint">{formatCurrency(item.quoted_price)}</p>
                  {item.delivery_timeline && (
                    <p className="text-[10px] text-slate-500 mt-0.5">Delivery: {item.delivery_timeline}</p>
                  )}
                </div>
              )}

              <div className="border-t border-slate-100 pt-3 mt-1 flex justify-between items-center">
                <button
                  onClick={() => onReply(item)}
                  className="text-slate-400 hover:text-blue-500 transition-colors flex items-center gap-1 text-xs font-semibold"
                >
                  <Send size={14} /> {status === 'new' || status === 'review' ? 'Send Quote' : 'Reply'}
                </button>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {status !== 'quoted' && status !== 'rejected' && (
                    <button
                      onClick={() => onMove(item.id, status === 'new' ? 'review' : 'quoted')}
                      className="p-1 rounded bg-slate-100 text-brand-mint hover:bg-brand-mint hover:text-white transition-colors"
                      title="Progress"
                    >
                      <Check size={14} />
                    </button>
                  )}
                  {status !== 'rejected' && (
                    <button
                      onClick={() => onMove(item.id, 'rejected')}
                      className="p-1 rounded bg-slate-100 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                      title="Reject"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const SellerInquiries = () => {
  const toast = useToast();
  const { grouped, loading, updateRFQStatus, submitQuote } = useRFQs({ role: 'seller' });
  const [quoteTarget, setQuoteTarget] = useState(null);

  const moveItem = async (id, newStatus) => {
    const { error } = await updateRFQStatus(id, newStatus);
    if (error) toast.error(`Failed to update: ${error}`);
    else toast.success(`RFQ moved to ${newStatus}`);
  };

  const handleQuoteSubmit = async (rfqId, quoteData) => {
    const { error } = await submitQuote(rfqId, quoteData);
    if (error) toast.error(`Failed to submit quote: ${error}`);
    else toast.success('Quote submitted successfully!');
  };

  return (
    <div className="w-full flex flex-col gap-8 h-full">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Inquiries (RFQs)</h1>
          <p className="text-slate-500 font-medium">Manage incoming requests for quote from buyers.</p>
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4">
        <KanbanColumn title="New Requests" status="new" items={grouped.new} onMove={moveItem} onReply={setQuoteTarget} loading={loading} />
        <KanbanColumn title="In Review" status="review" items={grouped.review} onMove={moveItem} onReply={setQuoteTarget} loading={loading} />
        <KanbanColumn title="Quoted" status="quoted" items={grouped.quoted} onMove={moveItem} onReply={setQuoteTarget} loading={loading} />
        <KanbanColumn title="Rejected" status="rejected" items={grouped.rejected} onMove={moveItem} onReply={setQuoteTarget} loading={loading} />
      </div>

      <QuoteReplyModal
        isOpen={!!quoteTarget}
        onClose={() => setQuoteTarget(null)}
        rfq={quoteTarget}
        onSubmit={handleQuoteSubmit}
      />
    </div>
  );
};

export default SellerInquiries;
