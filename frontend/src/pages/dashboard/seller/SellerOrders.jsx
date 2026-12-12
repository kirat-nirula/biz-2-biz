import React, { useState, useEffect } from 'react';
import {
  Search,
  FileText,
  Truck,
  CheckCircle2,
  Package,
  X,
  ChevronRight,
  Download,
  ArrowRight,
} from 'lucide-react';
import { useOrders } from '../../../hooks/useOrders';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import Modal from '../../../components/ui/Modal';
import StatusBadge from '../../../components/ui/StatusBadge';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import GSTInvoiceModal from '../../../components/dashboard/shared/GSTInvoiceModal';
import { formatCurrency, formatDate, exportToCSV } from '../../../utils/exportCSV';

const STATUS_FLOW = ['pending', 'processing', 'shipped', 'delivered'];

const getStepIcon = (status) => {
  switch (status) {
    case 'delivered':
      return <CheckCircle2 size={14} />;
    case 'shipped':
      return <Truck size={14} />;
    case 'processing':
      return <Package size={14} />;
    default:
      return <FileText size={14} />;
  }
};

const OrderDetailModal = ({ order, onClose, onStatusUpdate, onOpenInvoice, updating }) => {
  if (!order) return null;

  const currentIdx = STATUS_FLOW.indexOf(order.status);
  const nextStatus =
    currentIdx >= 0 && currentIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[currentIdx + 1] : null;
  const orderRef = order.order_code || order.id.slice(-8);

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      size="md"
      icon={<Package size={19} />}
      title={`Order ${orderRef}`}
      subtitle={`Received on ${formatDate(order.created_at)}`}
      headerExtra={<StatusBadge status={order.status} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
          <button
            type="button"
            onClick={() => onOpenInvoice(order)}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-brand-dark/12 bg-white text-brand-dark hover:bg-surface-muted text-xs font-semibold"
          >
            <FileText size={14} /> GST Invoice
          </button>

          {nextStatus ? (
            <button
              type="button"
              onClick={() => onStatusUpdate(order.id, nextStatus)}
              disabled={updating}
              className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs disabled:opacity-60"
            >
              {updating ? (
                <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Mark as {nextStatus}</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile px-4 py-2.5 rounded-xl bg-brand-navy text-white text-xs font-semibold"
            >
              Done
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-surface-subtle rounded-xl border border-brand-dark/8 p-3.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/50 mb-1">
              Buyer
            </p>
            <p className="text-sm font-bold text-brand-dark truncate">
              {order.buyer_company || 'Registered Buyer'}
            </p>
          </div>
          <div className="bg-surface-subtle rounded-xl border border-brand-dark/8 p-3.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/50 mb-1">
              Quantity
            </p>
            <p className="font-mono text-sm font-bold text-brand-dark tabular-nums">
              {Number(order.quantity || 0).toLocaleString()} units
            </p>
          </div>
          <div className="col-span-2 bg-surface-subtle rounded-xl border border-brand-dark/8 p-3.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/50 mb-1">
              Product
            </p>
            <p className="text-sm font-bold text-brand-dark">{order.product_name || '—'}</p>
          </div>
        </div>

        <div className="flex justify-between items-center bg-brand-sage-soft/60 border border-brand-mint/20 rounded-xl p-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
              Order Total
            </p>
            <p className="font-mono text-xl font-bold text-brand-mint-dark tabular-nums mt-0.5">
              {formatCurrency(order.total_price)}
            </p>
          </div>
          {order.shipping_address && (
            <div className="text-right">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-dark/55">
                Ship To
              </p>
              <p className="text-xs font-semibold text-brand-dark mt-0.5">{order.shipping_address}</p>
            </div>
          )}
        </div>

        {/* 4-Step Progress */}
        <div className="flex justify-between items-center relative px-2 pt-2">
          <div className="absolute top-[22px] left-8 right-8 h-0.5 bg-brand-dark/10" />
          {STATUS_FLOW.map((step, idx) => {
            const isComplete = idx <= currentIdx;
            return (
              <div key={step} className="flex flex-col items-center gap-1.5 z-10">
                <div
                  className={`size-8 rounded-full flex items-center justify-center border-2 ${
                    isComplete
                      ? 'bg-brand-mint text-white border-brand-mint'
                      : 'bg-white text-brand-dark/35 border-brand-dark/15'
                  }`}
                >
                  {getStepIcon(step)}
                </div>
                <span
                  className={`font-mono text-[10px] font-semibold uppercase ${
                    isComplete ? 'text-brand-dark' : 'text-brand-dark/40'
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

const SellerOrders = () => {
  const toast = useToast();
  const { profile } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(searchInput), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { orders, totalCount, loading, updateOrderStatus } = useOrders({
    role: 'seller',
    searchQuery,
    statusFilter,
  });

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdating(true);
    const { error } = await updateOrderStatus(orderId, newStatus);
    if (error) {
      toast.error(`Failed to update: ${error}`);
    } else {
      toast.success(`Order updated to ${newStatus}.`);
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    setUpdating(false);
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
        { key: 'buyer_company', label: 'Buyer' },
        { key: 'product_name', label: 'Product' },
        { key: 'quantity', label: 'Quantity' },
        { key: 'total_price', label: 'Total Amount' },
        { key: 'status', label: 'Status' },
        { key: 'created_at', label: 'Date' },
      ],
      'seller_orders'
    );
    toast.info('Orders exported to CSV.');
  };

  const statusTabs = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'Processing', value: 'processing' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Delivered', value: 'delivered' },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">
            Fulfillment Orders
          </h1>
          <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
            {loading ? 'Loading orders...' : `${totalCount} order${totalCount !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-subtle text-xs font-semibold self-start sm:self-auto"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="ledger-panel overflow-hidden flex flex-col">
        <div className="p-4 sm:p-5 border-b border-brand-dark/8 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center px-3.5 py-2 bg-surface-subtle border border-brand-dark/12 rounded-xl focus-within:bg-white focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors w-full lg:w-80">
            <Search size={15} className="text-brand-dark/40 mr-2 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search orders by code, buyer, or item..."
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

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {statusTabs.map((tab) => (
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
                <th className="px-4 py-3.5">Buyer</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark/6">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon="orders"
                      title={searchQuery || statusFilter ? 'No matching orders' : 'No fulfillment orders yet'}
                      description={
                        searchQuery || statusFilter
                          ? 'Try adjusting your search or status filter.'
                          : 'Orders placed by buyers from your quotes or catalog will appear here.'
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
                    <td className="px-4 py-4 font-semibold text-brand-dark">
                      {order.buyer_company || '—'}
                    </td>
                    <td className="px-4 py-4 text-brand-dark/80">
                      <span className="font-medium">{order.product_name || '—'}</span>
                      <span className="font-mono text-xs text-brand-dark/45 ml-1.5 tabular-nums">
                        ({order.quantity} units)
                      </span>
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

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusUpdate={handleStatusUpdate}
        onOpenInvoice={(o) => {
          setSelectedOrder(null);
          setInvoiceOrder(o);
        }}
        updating={updating}
      />

      <GSTInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
        sellerProfile={profile}
      />
    </div>
  );
};

export default SellerOrders;
