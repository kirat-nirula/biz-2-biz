import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ChevronRight,
  FileText,
  Download,
  X,
  Star,
  RotateCcw,
  MessageSquare,
  IndianRupee,
} from 'lucide-react';
import { useOrders } from '../../../hooks/useOrders';
import { useMessages } from '../../../hooks/useMessages';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import MetricCard from '../../../components/dashboard/shared/MetricCard';
import StatusBadge from '../../../components/ui/StatusBadge';
import Modal from '../../../components/ui/Modal';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import ReviewModal from '../../../components/dashboard/buyer/ReviewModal';
import GSTInvoiceModal from '../../../components/dashboard/shared/GSTInvoiceModal';
import { formatCurrency, formatDate, exportToCSV } from '../../../utils/exportCSV';

const STATUS_SUBTITLE = {
  pending: 'Awaiting supplier confirmation',
  processing: 'Preparing dispatch & quality check',
  shipped: 'In transit with logistics carrier',
  delivered: 'Delivered and completed',
};

const PAYMENT_LABELS = {
  escrow: 'Escrow protected',
  paid: 'Settled',
  pending: 'Payment pending',
};

const OrderTimeline = ({ status }) => {
  const steps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentIdx = steps.indexOf(status);

  return (
    <div className="flex flex-col gap-5 relative">
      {steps.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <div key={step} className="flex gap-3.5 relative">
            {idx !== steps.length - 1 && (
              <div
                className={`absolute left-[11px] top-6 bottom-[-20px] w-0.5 ${
                  isCompleted && idx < currentIdx ? 'bg-brand-mint' : 'bg-brand-dark/10'
                }`}
              />
            )}
            <div
              className={`size-6 rounded-full border-2 flex items-center justify-center z-10 shrink-0 ${
                isCompleted
                  ? 'bg-brand-mint border-brand-mint text-white'
                  : 'bg-white border-brand-dark/15'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 size={13} />
              ) : (
                <span className="size-1.5 rounded-full bg-brand-dark/25" />
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span
                className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                  isCompleted ? 'text-brand-dark' : 'text-brand-dark/40'
                }`}
              >
                {step}
              </span>
              {isCurrent && (
                <span className="text-[11px] font-medium text-brand-mint-dark mt-0.5">
                  {STATUS_SUBTITLE[step] || step}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OrderDetailsModal = ({
  order,
  buyerLocation,
  onClose,
  onOpenInvoice,
  onReorder,
  onMessageSupplier,
  reordering,
}) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  if (!order) return null;

  const orderRef = order.order_code || order.id.slice(-8);
  const paymentLabel = PAYMENT_LABELS[order.payment_status] || 'Standard B2B Terms';

  return (
    <>
      <Modal
        isOpen={Boolean(order)}
        onClose={onClose}
        size="lg"
        icon={<Package size={19} />}
        title={`Order ${orderRef}`}
        subtitle={`Placed on ${formatDate(order.created_at)}`}
        headerExtra={<StatusBadge status={order.status} />}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenInvoice(order)}
                className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-dark/12 bg-white text-brand-dark hover:bg-surface-muted text-xs font-semibold"
              >
                <FileText size={14} /> GST Invoice
              </button>
              {order.seller_id && (
                <button
                  type="button"
                  onClick={() => onMessageSupplier(order)}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-dark/12 bg-white text-brand-dark hover:bg-surface-muted text-xs font-semibold"
                >
                  <MessageSquare size={14} /> Message Supplier
                </button>
              )}
              {order.status === 'delivered' && order.seller_id && (
                <button
                  type="button"
                  onClick={() => setReviewOpen(true)}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
                >
                  <Star size={14} /> Rate Supplier
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={reordering}
              onClick={() => onReorder(order)}
              className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs disabled:opacity-60"
            >
              <RotateCcw size={14} />
              {reordering ? 'Reordering...' : 'Place Reorder'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-surface-subtle p-4 rounded-xl border border-brand-dark/8">
                <p className="font-mono text-[10px] font-semibold text-brand-dark/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Truck size={11} /> Supplier
                </p>
                <p className="text-sm font-bold text-brand-dark">{order.vendor || 'Registered Supplier'}</p>
              </div>
              <div className="bg-surface-subtle p-4 rounded-xl border border-brand-dark/8">
                <p className="font-mono text-[10px] font-semibold text-brand-dark/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <MapPin size={11} /> Delivery Location
                </p>
                <p className="text-sm font-bold text-brand-dark">
                  {order.shipping_address || buyerLocation || 'Not specified'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-brand-dark/10 p-4 flex items-center gap-4">
              <div className="size-12 rounded-xl bg-surface-subtle border border-brand-dark/8 flex items-center justify-center text-brand-mint-dark shrink-0">
                <Package size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-brand-dark text-sm truncate">{order.product_name}</h3>
                <p className="font-mono text-xs text-brand-dark/55 mt-0.5 tabular-nums">
                  Quantity: {order.quantity}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-base font-bold text-brand-mint-dark tabular-nums">
                  {formatCurrency(order.total_price)}
                </p>
                <p className="text-[11px] font-medium text-brand-dark/50 mt-0.5">{paymentLabel}</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 md:border-l md:border-brand-dark/8 md:pl-6 flex flex-col gap-4">
            <h3 className="font-mono text-[11px] font-semibold text-brand-dark/55 uppercase tracking-wider">
              Fulfillment Timeline
            </h3>
            <OrderTimeline status={order.status} />
          </div>
        </div>
      </Modal>

      <ReviewModal isOpen={reviewOpen} onClose={() => setReviewOpen(false)} order={order} />
    </>
  );
};

const BuyerOrders = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { startConversation } = useMessages();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [reordering, setReordering] = useState(false);

  const { orders, totalCount, loading, metrics, createOrder } = useOrders({
    role: 'buyer',
    searchQuery,
    statusFilter,
  });

  const handleReorder = async (order) => {
    setReordering(true);
    const { data, error } = await createOrder({
      product_id: order.product_id || null,
      product_name: order.product_name,
      quantity: order.quantity,
      unit_price: order.unit_price,
      total_price: order.total_price,
      vendor: order.vendor || undefined,
      seller_id: order.seller_id || undefined,
      buyer_company: order.buyer_company || profile?.company_name,
      shipping_address: order.shipping_address || profile?.location,
      status: 'processing',
    });
    setReordering(false);
    if (error) {
      toast.error('Failed to place reorder.');
    } else {
      toast.success(`Repeat order ${data?.order_code || ''} placed for ${order.product_name}.`);
      setSelectedOrder(null);
    }
  };

  const handleMessageSupplier = async (order) => {
    if (!order.seller_id) {
      toast.info('Supplier contact is not linked to this order.');
      return;
    }
    const { conversation, error } = await startConversation({
      participantId: order.seller_id,
      participantName: order.vendor || 'Supplier',
      contextTag: `Order ${order.order_code || order.id.slice(-6)} · ${order.product_name}`,
    });
    if (error) {
      toast.error(error);
      return;
    }
    setSelectedOrder(null);
    navigate('/dashboard/buyer/messages', { state: { convId: conversation?.id } });
  };

  const handleExport = () => {
    if (orders.length === 0) {
      toast.info('No orders available to export.');
      return;
    }
    exportToCSV(
      orders,
      [
        { key: 'order_code', label: 'Order Code' },
        { key: 'vendor', label: 'Supplier' },
        { key: 'product_name', label: 'Product' },
        { key: 'status', label: 'Status' },
        { key: 'total_price', label: 'Total Price' },
        { key: 'created_at', label: 'Date' },
      ],
      'my_orders'
    );
    toast.info('Order history exported to CSV.');
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">
            Purchase Orders
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
            {loading ? 'Loading orders...' : `${totalCount} purchase order${totalCount !== 1 ? 's' : ''} recorded`}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-subtle text-xs font-semibold self-start sm:self-auto"
        >
          <Download size={15} /> Export History
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="In Transit / Processing"
          value={String(metrics.shipped + metrics.processing)}
          subValue={`${metrics.pending} pending confirmation`}
          icon={<Clock size={18} />}
        />
        <MetricCard
          title="Delivered"
          value={String(metrics.delivered)}
          subValue="Completed shipments"
          icon={<CheckCircle2 size={18} />}
        />
        <MetricCard
          title="Total Spend"
          value={formatCurrency(metrics.totalRevenue)}
          subValue="Across all orders"
          icon={<IndianRupee size={18} />}
        />
      </div>

      {/* Orders Ledger */}
      <div className="ledger-panel overflow-hidden flex flex-col">
        <div className="p-4 sm:p-5 border-b border-brand-dark/8 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center px-3.5 py-2 bg-surface-subtle border border-brand-dark/12 rounded-xl focus-within:bg-white focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors w-full lg:w-80">
            <Search size={15} className="text-brand-dark/40 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search by order code or product..."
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
            {[
              { label: 'All', value: '' },
              { label: 'Processing', value: 'processing' },
              { label: 'Shipped', value: 'shipped' },
              { label: 'Delivered', value: 'delivered' },
            ].map((tab) => (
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

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-subtle border-b border-brand-dark/8 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-brand-dark/55">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Product &amp; Supplier</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark/6">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon="orders"
                      title={searchQuery || statusFilter ? 'No matching orders' : 'No purchase orders yet'}
                      description={
                        searchQuery || statusFilter
                          ? 'Try adjusting your search query or status filter.'
                          : 'Accepted supplier quotes and repeat orders will appear here with tracking and GST invoices.'
                      }
                    />
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="hover:bg-surface-subtle/80 transition-colors group cursor-pointer"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-brand-dark">
                      {order.order_code || order.id.slice(-8)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-brand-dark">{order.product_name}</div>
                      <div className="text-xs text-brand-dark/55 mt-0.5">
                        {order.vendor || 'Registered Supplier'} · {order.quantity} units
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs font-bold text-brand-dark tabular-nums">
                      {formatCurrency(order.total_price)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="inline-flex size-8 items-center justify-center rounded-lg text-brand-dark/45 group-hover:bg-brand-sage-soft group-hover:text-brand-mint-dark transition-colors">
                        <ChevronRight size={17} />
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <OrderDetailsModal
        order={selectedOrder}
        buyerLocation={profile?.location}
        onClose={() => setSelectedOrder(null)}
        onOpenInvoice={(o) => {
          setSelectedOrder(null);
          setInvoiceOrder(o);
        }}
        onReorder={handleReorder}
        onMessageSupplier={handleMessageSupplier}
        reordering={reordering}
      />

      <GSTInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
        buyerProfile={profile}
      />
    </div>
  );
};

export default BuyerOrders;
