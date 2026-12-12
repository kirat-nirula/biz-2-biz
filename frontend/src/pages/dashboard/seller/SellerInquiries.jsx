import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Check, X, Clock, Send } from 'lucide-react';
import { useRFQs } from '../../../hooks/useRFQs';
import { useMessages } from '../../../hooks/useMessages';
import { useToast } from '../../../contexts/ToastContext';
import QuoteReplyModal from '../../../components/dashboard/seller/QuoteReplyModal';
import { KanbanCardSkeleton } from '../../../components/ui/Skeleton';
import { timeAgo, formatCurrency } from '../../../utils/exportCSV';

const COLUMN_DOT = {
  new: 'bg-sky-500',
  review: 'bg-amber-500',
  quoted: 'bg-brand-mint',
  rejected: 'bg-red-500',
};

const KanbanColumn = ({ title, status, items, onMove, onReply, onMessage, loading }) => (
  <div className="flex flex-col gap-3 min-w-[280px] flex-1">
    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-brand-dark/10">
      <div className="flex items-center gap-2">
        <span className={`size-2 rounded-full ${COLUMN_DOT[status] || 'bg-slate-400'}`} />
        <h2 className="font-display font-bold text-sm text-brand-dark">{title}</h2>
      </div>
      <span className="font-mono text-[11px] font-semibold text-brand-dark/60 bg-surface-subtle px-2 py-0.5 rounded-md tabular-nums">
        {items.length}
      </span>
    </div>

    <div className="flex flex-col gap-3 min-h-[180px]">
      {loading ? (
        <>
          <KanbanCardSkeleton />
          <KanbanCardSkeleton />
        </>
      ) : items.length === 0 ? (
        <div className="h-28 border border-dashed border-brand-dark/15 bg-white/60 rounded-2xl flex items-center justify-center text-xs font-medium text-brand-dark/45">
          No {title.toLowerCase()}
        </div>
      ) : (
        items.map((item) => (
          <div key={item.id} className="ledger-panel card-lift p-4 flex flex-col gap-3">
            <div className="flex justify-between items-center gap-2">
              <span className="font-mono text-[10.5px] font-semibold text-brand-mint-dark bg-brand-sage-soft px-2 py-0.5 rounded-md border border-brand-mint/20">
                #{String(item.id).slice(-6)}
              </span>
              <span className="font-mono text-[10px] text-brand-dark/45 flex items-center gap-1">
                <Clock size={10} /> {timeAgo(item.created_at)}
              </span>
            </div>

            <div>
              <h3 className="font-display font-bold text-brand-dark text-sm leading-snug">
                {item.buyer_company || 'Registered Buyer'}
              </h3>
              <p className="text-xs text-brand-dark/70 font-medium mt-1">
                <span className="font-mono font-semibold tabular-nums">{item.quantity}x</span> {item.product_name}
              </p>
              {item.description && (
                <p className="text-xs text-brand-dark/55 mt-1.5 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>

            {item.quoted_price && (
              <div className="bg-brand-sage-soft/60 border border-brand-mint/20 rounded-xl px-3 py-2">
                <p className="font-mono text-xs font-bold text-brand-mint-dark tabular-nums">
                  {formatCurrency(item.quoted_price)}
                </p>
                {item.delivery_timeline && (
                  <p className="text-[11px] text-brand-dark/60 mt-0.5">Delivery: {item.delivery_timeline}</p>
                )}
              </div>
            )}

            <div className="border-t border-brand-dark/8 pt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onReply(item)}
                  className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-navy hover:bg-brand-darker text-white text-[11px] font-semibold"
                >
                  <Send size={11} className="text-brand-mint-bright" />
                  {status === 'new' || status === 'review' ? 'Quote' : 'Edit'}
                </button>
                {item.buyer_id && (
                  <button
                    type="button"
                    onClick={() => onMessage(item)}
                    className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-subtle hover:bg-surface-muted border border-brand-dark/10 text-brand-dark/75 text-[11px] font-semibold"
                  >
                    <MessageSquare size={11} /> Chat
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1">
                {status !== 'quoted' && status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => onMove(item.id, status === 'new' ? 'review' : 'quoted')}
                    aria-label="Advance inquiry status"
                    title={status === 'new' ? 'Move to In Review' : 'Mark Quoted'}
                    className="btn-tactile size-7 rounded-lg bg-surface-subtle border border-brand-dark/10 text-brand-mint-dark hover:bg-brand-mint hover:text-white flex items-center justify-center"
                  >
                    <Check size={13} />
                  </button>
                )}
                {status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => onMove(item.id, 'rejected')}
                    aria-label="Reject inquiry"
                    title="Reject"
                    className="btn-tactile size-7 rounded-lg bg-surface-subtle border border-brand-dark/10 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center"
                  >
                    <X size={13} />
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

const SellerInquiries = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { grouped, loading, updateRFQStatus, submitQuote } = useRFQs({ role: 'seller' });
  const { startConversation } = useMessages();
  const [quoteTarget, setQuoteTarget] = useState(null);

  const moveItem = async (id, newStatus) => {
    const { error } = await updateRFQStatus(id, newStatus);
    if (error) toast.error(`Failed to update: ${error}`);
    else toast.success(`Inquiry moved to ${newStatus}.`);
  };

  const handleQuoteSubmit = async (rfqId, quoteData) => {
    const res = await submitQuote(rfqId, quoteData);
    if (res.error) toast.error(`Failed to submit quote: ${res.error}`);
    else toast.success('Quote sent to buyer.');
    return res;
  };

  const handleMessageBuyer = async (rfq) => {
    if (!rfq.buyer_id) {
      toast.info('Buyer reference unavailable for this inquiry.');
      return;
    }
    const { conversation, error } = await startConversation({
      participantId: rfq.buyer_id,
      participantName: rfq.buyer_company || 'Buyer',
      contextTag: `RFQ · ${rfq.product_name}`,
    });
    if (error) {
      toast.error(error);
      return;
    }
    navigate('/dashboard/seller/messages', { state: { convId: conversation?.id } });
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">Buyer Inquiries</h1>
        <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
          Review incoming requests for quote, submit pricing, and track bid stages
        </p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 ledger-scroll">
        <KanbanColumn title="New Requests" status="new" items={grouped.new} onMove={moveItem} onReply={setQuoteTarget} onMessage={handleMessageBuyer} loading={loading} />
        <KanbanColumn title="In Review" status="review" items={grouped.review} onMove={moveItem} onReply={setQuoteTarget} onMessage={handleMessageBuyer} loading={loading} />
        <KanbanColumn title="Quoted" status="quoted" items={grouped.quoted} onMove={moveItem} onReply={setQuoteTarget} onMessage={handleMessageBuyer} loading={loading} />
        <KanbanColumn title="Rejected" status="rejected" items={grouped.rejected} onMove={moveItem} onReply={setQuoteTarget} onMessage={handleMessageBuyer} loading={loading} />
      </div>

      <QuoteReplyModal
        isOpen={Boolean(quoteTarget)}
        onClose={() => setQuoteTarget(null)}
        rfq={quoteTarget}
        onSubmit={handleQuoteSubmit}
      />
    </div>
  );
};

export default SellerInquiries;
