import React, { useState } from 'react';
import { Plus, Search, Filter, MessageSquare, Clock, CheckCircle2, AlertCircle, X, ChevronRight, Download } from 'lucide-react';
import { useRFQs } from '../../../hooks/useRFQs';
import { useToast } from '../../../contexts/ToastContext';
import CreateRFQModal from '../../../components/dashboard/buyer/CreateRFQModal';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import { timeAgo, formatCurrency, exportToCSV } from '../../../utils/exportCSV';

const getStatusBadge = (status) => {
  switch(status) {
    case 'accepted': return 'bg-brand-mint text-white shadow-sm';
    case 'quoted': return 'bg-blue-500 text-white shadow-sm';
    case 'review': return 'bg-orange-400 text-white shadow-sm';
    case 'new': return 'bg-slate-500 text-white shadow-sm';
    case 'rejected': return 'bg-red-500 text-white shadow-sm';
    default: return 'bg-slate-100 text-slate-500';
  }
};

const BuyerRFQs = () => {
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { rfqs, loading, metrics, createRFQ, updateRFQStatus } = useRFQs({ 
    role: 'buyer',
    searchQuery,
    statusFilter
  });

  const handleCreateRFQ = async (rfqData) => {
    const { error } = await createRFQ(rfqData);
    if (error) {
      toast.error(`Failed to create RFQ: ${error}`);
    } else {
      toast.success('RFQ submitted successfully! Suppliers will respond soon.');
      setIsModalOpen(false);
    }
  };

  const handleAcceptQuote = async (rfqId) => {
    const { error } = await updateRFQStatus(rfqId, 'accepted');
    if (error) toast.error('Failed to accept quote');
    else toast.success('Quote accepted! Moving to order stage.');
  };

  const handleExport = () => {
    exportToCSV(rfqs, [
      { key: 'id', label: 'RFQ ID' },
      { key: 'product_name', label: 'Product' },
      { key: 'quantity', label: 'Quantity' },
      { key: 'status', label: 'Status' },
      { key: 'vendor', label: 'Supplier' },
      { key: 'quoted_price', label: 'Quoted Price' },
      { key: 'created_at', label: 'Date Sent' },
    ], 'my_rfqs');
    toast.info('RFQs exported as CSV');
  };

  return (
    <div className="flex flex-col gap-8 w-full h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Request for Quotes</h1>
          <p className="text-slate-500 font-medium">
            {loading ? 'Loading...' : `Track and manage your ${rfqs.length} active procurement requests`}
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-mint text-white font-bold shadow-md hover:bg-brand-mint/90 transition-all hover:-translate-y-0.5"
          >
            <Plus size={18} />
            <span>New RFQ</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Sent</p>
          <p className="text-xl font-extrabold text-slate-800">{metrics.total}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Awaiting</p>
          <p className="text-xl font-extrabold text-blue-500">{metrics.active}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Quotes Received</p>
          <p className="text-xl font-extrabold text-brand-mint">{metrics.quoted}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Accepted</p>
          <p className="text-xl font-extrabold text-purple-500">{metrics.accepted}</p>
        </div>
      </div>

      {/* Search & Table */}
      <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex items-center px-4 py-2 border border-slate-200 rounded-lg focus-within:border-brand-mint bg-white/50 w-full sm:w-80">
            <SearchIcon size={16} className="text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Search by product or supplier..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-700"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-lg bg-white/50 text-slate-600 font-medium text-sm outline-none focus:border-brand-mint"
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="review">In Review</option>
            <option value="quoted">Quoted</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white/40">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-100 uppercase text-[10px] font-bold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">RFQ Details</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Quoted Price</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : rfqs.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState 
                      icon="rfqs" 
                      title={searchQuery || statusFilter ? "No RFQs found" : "No RFQs yet"} 
                      description={searchQuery || statusFilter ? "Try adjusting your search filters" : "Create your first Request for Quote to start receiving competitive bids from suppliers."}
                      actionLabel={!searchQuery && !statusFilter ? "Create RFQ" : null}
                      onAction={() => setIsModalOpen(true)}
                    />
                  </td>
                </tr>
              ) : (
                rfqs.map((rfq) => (
                  <tr key={rfq.id} className="hover:bg-white/60 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{rfq.product_name}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter flex items-center gap-1 mt-0.5">
                          #{rfq.id} • {rfq.quantity} units • {timeAgo(rfq.created_at)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                          {(rfq.vendor || 'A').charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-700">{rfq.vendor || 'Awaiting Supplier...'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${getStatusBadge(rfq.status)}`}>
                        {rfq.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-bold text-slate-800">
                      {rfq.quoted_price ? formatCurrency(rfq.quoted_price) : '—'}
                    </td>
                    <td className="px-6 py-5 text-right">
                      {rfq.status === 'quoted' ? (
                        <button 
                          onClick={() => handleAcceptQuote(rfq.id)}
                          className="px-4 py-1.5 bg-brand-mint text-white text-xs font-bold rounded-lg shadow-sm hover:bg-brand-mint/90 transition-all active:scale-[0.98]"
                        >
                          Accept
                        </button>
                      ) : (
                        <button className="p-2 text-slate-400 hover:text-brand-mint transition-colors rounded-lg hover:bg-slate-100">
                          <MessageSquare size={16} />
                        </button>
                      )}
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
    </div>
  );
};

export default BuyerRFQs;
