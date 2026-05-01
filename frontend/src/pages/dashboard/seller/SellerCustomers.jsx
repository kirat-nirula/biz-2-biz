import React, { useState, useEffect } from 'react';
import { Search, Mail, Building2, MapPin, ShoppingBag, Clock, X } from 'lucide-react';
import { useOrders } from '../../../hooks/useOrders';
import { CardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/exportCSV';

const getBadgeStyle = (orderCount) => {
  if (orderCount >= 5) return 'bg-purple-100 text-purple-700 border-purple-200';
  if (orderCount >= 2) return 'bg-blue-100 text-blue-700 border-blue-200';
  return 'bg-brand-mint/20 text-brand-mint border-brand-mint/30';
};

const getTier = (orderCount) => {
  if (orderCount >= 5) return 'Enterprise';
  if (orderCount >= 2) return 'Regular';
  return 'New';
};

const SellerCustomers = () => {
  const { orders, loading } = useOrders({ role: 'seller', pageSize: 100 });
  const [searchInput, setSearchInput] = useState('');
  const [customers, setCustomers] = useState([]);

  // Aggregate customers from orders
  useEffect(() => {
    const custMap = {};
    orders.forEach(order => {
      const buyerId = order.buyer_id;
      const name = order.buyer_company || 'Unknown';
      if (!custMap[buyerId]) {
        custMap[buyerId] = {
          id: buyerId,
          name: name,
          email: `${name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
          location: 'India',
          orderCount: 0,
          totalSpend: 0,
          lastOrder: order.created_at || order.date,
        };
      }
      custMap[buyerId].orderCount++;
      custMap[buyerId].totalSpend += (order.total_price || 0);
      const orderDate = new Date(order.created_at || order.date);
      if (orderDate > new Date(custMap[buyerId].lastOrder)) {
        custMap[buyerId].lastOrder = order.created_at || order.date;
      }
    });

    let result = Object.values(custMap).sort((a, b) => b.totalSpend - a.totalSpend);

    if (searchInput) {
      const q = searchInput.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
    }

    setCustomers(result);
  }, [orders, searchInput]);

  return (
    <div className="flex flex-col gap-8 w-full h-full">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Customers</h1>
          <p className="text-slate-500 font-medium">
            {loading ? 'Loading...' : `${customers.length} customer${customers.length !== 1 ? 's' : ''} — Aggregated from your order history`}
          </p>
        </div>
      </div>

      <div className="flex items-center px-4 py-3 border border-slate-200 rounded-xl focus-within:border-brand-mint focus-within:ring-2 ring-brand-mint/20 transition-all bg-white/80 w-full md:w-96 shadow-sm">
        <Search size={18} className="text-slate-400 mr-3" />
        <input
          type="text"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Search by company or email..."
          className="w-full bg-transparent outline-none text-sm font-medium text-slate-700"
        />
        {searchInput && <button onClick={() => setSearchInput('')} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon="customers"
          title={searchInput ? 'No customers match your search' : 'No customers yet'}
          description={searchInput ? 'Try a different search term' : 'Customers will appear here as you receive orders'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {customers.map(customer => {
            const tier = getTier(customer.orderCount);
            return (
              <div key={customer.id} className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm hover:shadow-md transition-all group flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-mint to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg leading-tight">{customer.name}</h3>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${getBadgeStyle(customer.orderCount)}`}>
                        {tier}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-1">
                  <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                    <span className="w-6 h-6 rounded flex items-center justify-center bg-slate-50"><Mail size={14} className="text-slate-400" /></span>
                    {customer.email}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                    <span className="w-6 h-6 rounded flex items-center justify-center bg-slate-50"><ShoppingBag size={14} className="text-slate-400" /></span>
                    {customer.orderCount} order{customer.orderCount !== 1 ? 's' : ''} placed
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                    <span className="w-6 h-6 rounded flex items-center justify-center bg-slate-50"><Clock size={14} className="text-slate-400" /></span>
                    Last order: {formatDate(customer.lastOrder)}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-between items-center mt-auto">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Lifetime Value</p>
                    <p className="text-lg font-extrabold text-brand-mint">{formatCurrency(customer.totalSpend)}</p>
                  </div>
                  <button className="px-4 py-2 bg-slate-50 hover:bg-brand-mint hover:text-white transition-colors border border-slate-200 rounded-lg text-sm font-bold text-slate-600 shadow-sm">
                    View Profile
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
