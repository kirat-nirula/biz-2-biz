import React, { useState, useEffect } from 'react';
import { Search, Filter, FileText, Truck, CheckCircle, Package, X, ChevronLeft, ChevronRight, Download, ArrowRight } from 'lucide-react';
import { useOrders } from '../../../hooks/useOrders';
import { useToast } from '../../../contexts/ToastContext';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate, exportToCSV } from '../../../utils/exportCSV';

const getStatusBadge = (status) => {
  switch(status) {
    case 'delivered': return 'bg-brand-mint/20 text-brand-mint border border-brand-mint/30';
    case 'shipped': return 'bg-blue-100 text-blue-600 border border-blue-200';
    case 'processing': return 'bg-orange-100 text-orange-600 border border-orange-200';
    case 'pending': return 'bg-yellow-100 text-yellow-600 border border-yellow-200';
    case 'cancelled': return 'bg-red-100 text-red-600 border border-red-200';
    default: return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
};

const getStatusIcon = (status) => {
  switch(status) {
    case 'delivered': return <CheckCircle size={14} />;
    case 'shipped': return <Truck size={14} />;
    case 'processing': return <Package size={14} />;
    default: return <FileText size={14} />;
  }
};

const STATUS_FLOW = ['pending', 'processing', 'shipped', 'delivered'];

const OrderDetailModal = ({ order, onClose, onStatusUpdate, updating }) => {
  if (!order) return null;

  const currentIdx = STATUS_FLOW.indexOf(order.status);
  const nextStatus = currentIdx >= 0 && currentIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[currentIdx + 1] : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-8 flex flex-col gap-5 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-slate-800">Order {order.id}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><X size={20} /></button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Buyer</p>
            <p className="text-sm font-bold text-slate-800">{order.buyer_company || 'Unknown'}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Date</p>
            <p className="text-sm font-bold text-slate-800">{formatDate(order.created_at || order.date)}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Product</p>
            <p className="text-sm font-bold text-slate-800">{order.product_name || '—'}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Quantity</p>
            <p className="text-sm font-bold text-slate-800">{order.quantity?.toLocaleString()} units</p>
          </div>
        </div>

        <div className="flex justify-between items-center bg-brand-mint/5 border border-brand-mint/20 rounded-xl p-4">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase">Total Amount</p>
            <p className="text-2xl font-extrabold text-brand-mint">{formatCurrency(order.total_price)}</p>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${getStatusBadge(order.status)}`}>
            {getStatusIcon(order.status)}
            {order.status}
          </span>
        </div>

        {/* Status Timeline */}
        <div className="flex justify-between items-center relative mt-2 mb-1 px-2">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 -z-10 mx-8 rounded-full"/>
          {STATUS_FLOW.map((step, idx) => {
            const isComplete = idx <= currentIdx;
            return (
              <div key={step} className="flex flex-col items-center gap-1.5 z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${isComplete ? 'bg-brand-mint text-white border-white shadow-md' : 'bg-white text-slate-400 border-slate-200'}`}>
                  {getStatusIcon(step)}
                </div>
                <span className={`text-[10px] font-bold capitalize ${isComplete ? 'text-slate-800' : 'text-slate-400'}`}>{step}</span>
              </div>
            );
          })}
        </div>

        {nextStatus && (
          <button
            onClick={() => onStatusUpdate(order.id, nextStatus)}
            disabled={updating}
            className="w-full py-3 rounded-xl bg-brand-mint text-white font-bold flex items-center justify-center gap-2 hover:bg-brand-mint/90 transition-all shadow-md disabled:opacity-60"
          >
            {updating ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Mark as {nextStatus}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

const SellerOrders = () => {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => { setSearchQuery(searchInput); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { orders, totalCount, loading, totalPages, updateOrderStatus } = useOrders({
    role: 'seller', searchQuery, statusFilter, page, pageSize: 10,
  });

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdating(true);
    const { error } = await updateOrderStatus(orderId, newStatus);
    if (error) toast.error(`Failed to update: ${error}`);
    else {
      toast.success(`Order marked as ${newStatus}`);
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
    setUpdating(false);
  };

  const handleExport = () => {
    exportToCSV(orders, [
      { key: 'id', label: 'Order ID' },
      { key: 'buyer_company', label: 'Buyer' },
      { key: 'product_name', label: 'Product' },
      { key: 'quantity', label: 'Quantity' },
      { key: 'total_price', label: 'Total Amount' },
      { key: 'status', label: 'Status' },
      { key: 'created_at', label: 'Date' },
    ], 'seller_orders');
    toast.info('Orders exported as CSV');
  };

  const statusTabs = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'Processing', value: 'processing' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Delivered', value: 'delivered' },
  ];

  return (
    <div className="flex flex-col gap-8 w-full h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Order Management</h1>
          <p className="text-slate-500 font-medium">
            {loading ? 'Loading...' : `${totalCount} order${totalCount !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all shadow-sm">
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm flex flex-col gap-4">
        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {statusTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => { setStatusFilter(tab.value); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === tab.value
                  ? 'bg-brand-mint text-white shadow-sm'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center px-4 py-2 border border-slate-200 rounded-lg focus-within:border-brand-mint focus-within:ring-2 ring-brand-mint/20 transition-all bg-white/50 w-full sm:w-80">
          <Search size={16} className="text-slate-400 mr-2" />
          <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search orders..." className="w-full bg-transparent outline-none text-sm font-medium text-slate-700" />
          {searchInput && <button onClick={() => setSearchInput('')} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white/40">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 uppercase text-[10px] sm:text-xs font-bold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Buyer</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState icon="orders" title="No orders found" description={searchQuery || statusFilter ? 'Try adjusting your search or filters' : 'Orders from buyers will appear here'} />
                  </td>
                </tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id} className="hover:bg-white/60 transition-colors group cursor-pointer" onClick={() => setSelectedOrder(order)}>
                    <td className="px-6 py-4 font-bold text-brand-mint">{order.id}</td>
                    <td className="px-6 py-4 text-slate-800 font-bold">{order.buyer_company || '—'}</td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {order.product_name || '—'}
                      <span className="text-xs text-slate-400 ml-1">({order.quantity} units)</span>
                    </td>
                    <td className="px-6 py-4 text-slate-800 font-bold">{formatCurrency(order.total_price)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold capitalize ${getStatusBadge(order.status)}`}>
                        {getStatusIcon(order.status)} {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="px-3 py-1.5 text-slate-600 hover:text-brand-mint bg-white shadow-sm rounded-md border border-slate-100 transition-colors font-semibold text-xs">
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500 font-medium">Page {page} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-white disabled:opacity-40 transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-white disabled:opacity-40 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusUpdate={handleStatusUpdate}
        updating={updating}
      />
    </div>
  );
};

export default SellerOrders;
