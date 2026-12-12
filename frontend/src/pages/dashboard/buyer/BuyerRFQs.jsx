import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, MessageSquare, Download, X, Trash2, CheckCircle2 } from 'lucide-react';
import { useRFQs } from '../../../hooks/useRFQs';
import { useOrders } from '../../../hooks/useOrders';
import { useMessages } from '../../../hooks/useMessages';
import { useToast } from '../../../contexts/ToastContext';
import CreateRFQModal from '../../../components/dashboard/buyer/CreateRFQModal';
import StatusBadge from '../../../components/ui/StatusBadge';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { timeAgo, formatCurrency, exportToCSV } from '../../../utils/exportCSV';

const STATUS_TABS = [
  { label: 'All', value: '' },
  { label: 'New', value: 'new' },
  { label: 'In Review', value: 'review' },
  { label: 'Quoted', value: 'quoted' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Rejected', value: 'rejected' },
];

const BuyerRFQs = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [accepting, setAccepting] = useState('');

  const { rfqs, loading, metrics, createRFQ, updateRFQStatus, deleteRFQ } = useRFQs({
    role: 'buyer',
    searchQuery,
    statusFilter,
  });
  const { createOrder } = useOrders({ role: 'buyer' });
  const { startConversation } = useMessages();

  const handleCreateRFQ = async (rfqData) => {
    const res = await createRFQ(rfqData);
    if (res.error) {
      toast.error(`Failed to create RFQ: ${res.error}`);
    } else {
      toast.success('RFQ submitted. Suppliers can now review and bid.');
    }
    return res;
  };

  const handleAcceptQuote = async (rfq) => {
    setAccepting(rfq.id);
    const { error: rfqError } = await updateRFQStatus(rfq.id, 'accepted');
    if (rfqError) {
      toast.error('Failed to accept quote.');
      setAccepting('');
      return;
    }
    const total = Number(rfq.quoted_price || 0);
    const qty = Number(rfq.quantity || 1);
    const { error: orderError } = await createOrder({
      product_name: rfq.product_name,
      quantity: qty,
      unit_price: qty > 0 ? Math.round(total / qty) : total,
      total_price: total,
      vendor: rfq.vendor || undefined,
      seller_id: rfq.seller_id || undefined,
      rfq_id: rfq.id,
      buyer_company: rfq.buyer_company,
      status: 'processing',
    });
    if (orderError) {
      toast.error('Quote accepted, but order creation failed.');
    } else {
      toast.success('Quote accepted and purchase order created.');
    }
    setAccepting('');
  };

  const handleMessageSupplier = async (rfq) => {
    if (!rfq.seller_id) {
      toast.info('A supplier has not been assigned to this RFQ yet.');
      return;
    }
    const { conversation, error } = await startConversation({
      participantId: rfq.seller_id,
      participantName: rfq.vendor || 'Supplier',
      contextTag: `RFQ · ${rfq.product_name}`,
    });
    if (error) {
      toast.error(error);
      return;
    }
    navigate('/dashboard/buyer/messages', { state: { convId: conversation?.id } });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await deleteRFQ(deleteTarget);
    if (error) toast.error('Failed to delete RFQ.');
    else toast.success('RFQ removed.');
    setDeleteTarget(null);
  };

  const handleExport = () => {
    if (rfqs.length === 0) {
      toast.info('No RFQs available to export.');
      return;
    }
    exportToCSV(
      rfqs,
      [
        { key: 'id', label: 'RFQ ID' },
        { key: 'product_name', label: 'Product' },
        { key: 'quantity', label: 'Quantity' },
        { key: 'status', label: 'Status' },
        { key: 'vendor', label: 'Supplier' },
        { key: 'quoted_price', label: 'Quoted Price' },
        { key: 'created_at', label: 'Date Sent' },
      ],
      'my_rfqs'
    );
    toast.info('RFQs exported to CSV.');
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">
            Quotes &amp; RFQs
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
            {loading
              ? 'Loading procurement requests...'
              : `${rfqs.length} request${rfqs.length !== 1 ? 's' : ''} found`}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-subtle text-xs font-semibold"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
          >
            <Plus size={15} />
            <span>New RFQ</span>
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Sent', value: metrics.total, accent: 'text-brand-dark' },
          { label: 'Awaiting Bids', value: metrics.active, accent: 'text-amber-700' },
          { label: 'Quotes Received', value: metrics.quoted, accent: 'text-sky-700' },
          { label: 'Accepted', value: metrics.accepted, accent: 'text-brand-mint-dark' },
        ].map((m) => (
          <div key={m.label} className="ledger-panel p-4">
            <p className="text-xs font-medium text-brand-dark/55">{m.label}</p>
            <p className={`font-display font-bold text-2xl tabular-nums mt-1 ${m.accent}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Table Ledger */}
      <div className="ledger-panel overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="p-4 sm:p-5 border-b border-brand-dark/8 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center px-3.5 py-2 bg-surface-subtle border border-brand-dark/12 rounded-xl focus-within:bg-white focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors w-full lg:w-80">
            <Search size={15} className="text-brand-dark/40 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search by product or supplier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-medium text-brand-dark placeholder:text-brand-dark/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-brand-dark/40 hover:text-brand-dark ml-1"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {STATUS_TABS.map((tab) => (
              <button
                type="button"
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border ${
                  statusFilter === tab.value
                    ? 'bg-brand-navy text-white border-brand-navy'
                    : 'bg-surface-subtle text-brand-dark/65 border-brand-dark/8 hover:bg-surface-muted'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-subtle border-b border-brand-dark/8 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-brand-dark/55">
              <tr>
                <th className="px-5 py-3.5">RFQ Details</th>
                <th className="px-4 py-3.5">Supplier</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Quoted Total</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark/6">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : rfqs.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon="rfqs"
                      title={searchQuery || statusFilter ? 'No RFQs match your filters' : 'No RFQs issued yet'}
                      description={
                        searchQuery || statusFilter
                          ? 'Try clearing your search or selecting another status.'
                          : 'Issue your first Request for Quote to gather competitive pricing from suppliers.'
                      }
                      actionLabel={!searchQuery && !statusFilter ? 'Issue New RFQ' : null}
                      onAction={() => setIsModalOpen(true)}
                    />
                  </td>
                </tr>
              ) : (
                rfqs.map((rfq) => (
                  <tr key={rfq.id} className="hover:bg-surface-subtle/70 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-brand-dark">{rfq.product_name}</span>
                        <span className="font-mono text-[11px] text-brand-dark/50 mt-0.5 tabular-nums">
                          #{rfq.id.slice(-6)} · {rfq.quantity} {rfq.unit || 'units'} · {timeAgo(rfq.created_at)}
                        </span>
                        {rfq.description && (
                          <span className="text-xs text-brand-dark/55 mt-1 line-clamp-1 max-w-md">
                            {rfq.description}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {rfq.vendor ? (
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-lg bg-surface-subtle border border-brand-dark/10 flex items-center justify-center text-brand-dark font-bold text-xs uppercase shrink-0">
                            {rfq.vendor.charAt(0)}
                          </div>
                          <span className="font-medium text-brand-dark text-sm">{rfq.vendor}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-brand-dark/45 italic">Open broadcast</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={rfq.status} />
                    </td>
                    <td className="px-4 py-4">
                      {rfq.quoted_price ? (
                        <div>
                          <div className="font-mono text-xs font-bold text-brand-dark tabular-nums">
                            {formatCurrency(rfq.quoted_price)}
                          </div>
                          {rfq.delivery_timeline && (
                            <div className="text-[11px] text-brand-dark/50 mt-0.5">{rfq.delivery_timeline}</div>
                          )}
                        </div>
                      ) : (
                        <span className="font-mono text-xs text-brand-dark/35">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {rfq.status === 'quoted' && (
                          <button
                            type="button"
                            onClick={() => handleAcceptQuote(rfq)}
                            disabled={accepting === rfq.id}
                            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold rounded-xl shadow-xs disabled:opacity-60"
                          >
                            {accepting === rfq.id ? (
                              <span className="size-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <CheckCircle2 size={13} />
                            )}
                            Accept
                          </button>
                        )}
                        {rfq.seller_id && (
                          <button
                            type="button"
                            onClick={() => handleMessageSupplier(rfq)}
                            title="Message supplier"
                            aria-label="Message supplier"
                            className="btn-tactile size-8 rounded-xl border border-brand-dark/10 bg-white text-brand-dark/60 hover:text-brand-mint-dark hover:border-brand-mint/40 flex items-center justify-center"
                          >
                            <MessageSquare size={14} />
                          </button>
                        )}
                        {(rfq.status === 'new' || rfq.status === 'rejected') && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(rfq.id)}
                            title="Delete RFQ"
                            aria-label="Delete RFQ"
                            className="btn-tactile size-8 rounded-xl border border-brand-dark/10 bg-white text-brand-dark/50 hover:text-red-600 hover:border-red-200 hover:bg-red-50 flex items-center justify-center"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CreateRFQModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateRFQ}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete RFQ?"
        message="This request for quote will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete RFQ"
        variant="danger"
      />
    </div>
  );
};

export default BuyerRFQs;
