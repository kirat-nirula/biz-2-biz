import React, { useState } from 'react';
import { Search, Package, Truck, CheckCircle2, Clock, MapPin, ChevronRight, FileText, Download, X } from 'lucide-react';
import { useOrders } from '../../../hooks/useOrders';
import { useToast } from '../../../contexts/ToastContext';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate, exportToCSV } from '../../../utils/exportCSV';

const getStatusColor = (status) => {
  switch(status) {
    case 'delivered': return 'text-brand-mint border-brand-mint bg-brand-mint/10';
    case 'shipped': return 'text-blue-500 border-blue-200 bg-blue-50';
    case 'processing': return 'text-orange-500 border-orange-200 bg-orange-50';
    default: return 'text-slate-400 border-slate-200 bg-slate-50';
  }
};

const OrderTimeline = ({ status }) => {
  const steps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentIdx = steps.indexOf(status);

  return (
    <div className="flex flex-col gap-6 relative">
      {steps.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <div key={step} className="flex gap-4 relative">
            {idx !== steps.length - 1 && (
              <div className={`absolute left-[11px] top-6 bottom-[-24px] w-0.5 ${isCompleted && idx < currentIdx ? 'bg-brand-mint' : 'bg-slate-100'}`} />
            )}
            <div className={`w-6 h-6 rounded-full border-4 flex items-center justify-center z-10 shrink-0 transition-all ${
              isCompleted ? 'bg-brand-mint border-white shadow-md' : 'bg-white border-slate-100'
            }`}>
              {isCompleted ? <CheckCircle2 size={12} className="text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />}
            </div>
            <div className="flex flex-col">
              <span className={`text-xs font-bold uppercase tracking-wider ${isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                {step}
              </span>
              {isCurrent && (
                <span className="text-[10px] font-semibold text-brand-mint bg-brand-mint/10 px-2 py-0.5 rounded-md mt-1 self-start">
                  Estimated Arrival: 2 Days
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

import ReviewModal from '../../../components/dashboard/buyer/ReviewModal';

const OrderDetailsModal = ({ order, onClose }) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  if (!order) return null;
  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 flex flex-col md:flex-row gap-8 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Order #{order.id}</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">Placed on {formatDate(order.created_at)}</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <Truck size={10} /> Supplier
                </p>
                <p className="text-sm font-bold text-slate-800">{order.vendor || 'Supplier'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <MapPin size={10} /> Shipping To
                </p>
                <p className="text-sm font-bold text-slate-800">Your Company, Logistics Hub A</p>
              </div>
            </div>

            <div className="border border-slate-100 rounded-2xl p-5 bg-white/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                  <Package size={24} className="text-slate-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 leading-tight">{order.product_name}</h3>
                  <p className="text-xs font-semibold text-slate-400">Quantity: {order.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-brand-mint">{formatCurrency(order.total_price)}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Paid via Wallet</p>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                {order.status === 'delivered' ? (
                  <button 
                    onClick={() => setReviewOpen(true)}
                    className="flex-1 py-2.5 bg-amber-500 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-amber-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Star size={14} /> Review Supplier
                  </button>
                ) : (
                  <button className="flex-1 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-100 transition-colors">
                    Download Invoice
                  </button>
                )}
                <button className="flex-1 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 transition-colors shadow-sm">
                  Message Supplier
                </button>
              </div>
            </div>
          </div>

          <div className="w-full md:w-56 flex flex-col gap-6">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Tracking Status</h3>
            <OrderTimeline status={order.status} />
          </div>
        </div>
      </div>
      <ReviewModal isOpen={reviewOpen} onClose={() => setReviewOpen(false)} order={order} />
    </>
  );
};

const BuyerOrders = () => {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { orders, totalCount, loading, metrics } = useOrders({
    role: 'buyer',
    searchQuery,
    statusFilter
  });

  const handleExport = () => {
    exportToCSV(orders, [
      { key: 'id', label: 'Order ID' },
      { key: 'vendor', label: 'Supplier' },
      { key: 'product_name', label: 'Product' },
      { key: 'status', label: 'Status' },
      { key: 'total_price', label: 'Price' },
      { key: 'created_at', label: 'Date' },
    ], 'my_orders');
    toast.info('Orders exported as CSV');
  };

  return (
    <div className="flex flex-col gap-8 w-full h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Orders & Tracking</h1>
          <p className="text-slate-500 font-medium">{loading ? 'Loading orders...' : `Managing your ${totalCount} active and past orders`}</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all shadow-sm"
        >
          <Download size={16} /> Export History
        </button>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-6 border-l-4 border-l-blue-500 !rounded-2xl shadow-sm bg-white/60">
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <Clock size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">In Transit</span>
          </div>
          <p className="text-4xl font-black text-slate-800">{metrics.shipped + metrics.processing}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-brand-mint !rounded-2xl shadow-sm bg-white/60">
          <div className="flex items-center gap-3 text-brand-mint mb-2">
            <CheckCircle2 size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">Received</span>
          </div>
          <p className="text-4xl font-black text-slate-800">{metrics.delivered}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-slate-800 !rounded-2xl shadow-sm bg-white/60">
          <div className="flex items-center gap-3 text-slate-800 mb-2">
            <FileText size={20} />
            <span className="text-[10px] font-black uppercase tracking-widest">Total Spend</span>
          </div>
          <p className="text-4xl font-black text-slate-800 truncate">{formatCurrency(metrics.totalRevenue)}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex items-center px-4 py-2 border border-slate-200 rounded-lg focus-within:border-brand-mint bg-white/50 w-full sm:w-80 shadow-sm">
            <Search size={16} className="text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Search by ID or product..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-700"
            />
          </div>
          <div className="flex gap-2">
            {['', 'shipped', 'delivered', 'processing'].map(status => (
              <button 
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  statusFilter === status ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200 lg:hover:bg-slate-50'
                }`}
              >
                {status || 'All'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white/40">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-100 uppercase text-[10px] font-bold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Product / Supplier</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState 
                      icon="orders" 
                      title="No orders found" 
                      description={searchQuery || statusFilter ? "Try a different search or filter" : "Your order history is empty. Start sourcing from verified suppliers."} 
                    />
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr 
                    key={order.id} 
                    onClick={() => setSelectedOrder(order)}
                    className="hover:bg-white/60 transition-colors group cursor-pointer"
                  >
                    <td className="px-6 py-5 font-black text-slate-800">#{order.id}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 leading-tight">{order.product_name}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">{order.vendor}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-bold text-slate-800">{formatCurrency(order.total_price)}</td>
                    <td className="px-6 py-5">
                      <span className={`px-2.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="inline-flex p-1.5 rounded-lg lg:group-hover:bg-brand-mint lg:group-hover:text-white text-slate-400 transition-all">
                        <ChevronRight size={18} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
};

export default BuyerOrders;
