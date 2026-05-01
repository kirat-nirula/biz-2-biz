import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRFQs } from '../../../hooks/useRFQs';
import { useOrders } from '../../../hooks/useOrders';
import { useWishlist } from '../../../hooks/useWishlist';
import MetricCard from '../../../components/dashboard/shared/MetricCard';
import { MetricCardSkeleton } from '../../../components/ui/Skeleton';
import { Clock, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../../utils/exportCSV';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useNavigate } from 'react-router-dom';

gsap.registerPlugin(useGSAP);

const MOCK_SPEND_DATA = [
  { month: 'Jul', spend: 4200 },
  { month: 'Aug', spend: 8100 },
  { month: 'Sep', spend: 6500 },
  { month: 'Oct', spend: 12400 },
  { month: 'Nov', spend: 9800 },
  { month: 'Dec', spend: 15200 },
];

const SpendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-xl px-4 py-3 shadow-lg border border-slate-100">
      <p className="text-xs font-bold text-slate-800 mb-1">{label}</p>
      <p className="text-sm font-bold text-brand-mint">{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

const BuyerOverview = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const { metrics: rfqMetrics, loading: rfqLoading } = useRFQs({ role: 'buyer' });
  const { metrics: orderMetrics, orders, loading: orderLoading } = useOrders({ role: 'buyer' });
  const { items: wishlistItems, loading: wishLoading } = useWishlist();

  const isLoading = rfqLoading || orderLoading || wishLoading;

  useGSAP(() => {
    if (isLoading) return;
    gsap.fromTo(
      ".stagger-item",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: "power3.out", clearProps: "transform" }
    );
  }, { scope: containerRef, dependencies: [isLoading] });

  const companyName = profile?.company_name || 'Buyer Company';
  const totalSpend = orders.reduce((sum, o) => sum + (o.total_price || 0), 0);

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-8">
      <div className="stagger-item">
        <h1 className="text-3xl font-extrabold text-slate-800 mb-1 tracking-tight">
          Welcome back, {user?.email?.split('@')[0] || 'Buyer'}
        </h1>
        <p className="text-slate-500 font-medium">{companyName} Procurement portal</p>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <><MetricCardSkeleton /><MetricCardSkeleton /><MetricCardSkeleton /><MetricCardSkeleton /></>
        ) : (
          <>
            <MetricCard title="Sent RFQs" value={String(rfqMetrics.total)} subValue="Awaiting responses" stagger />
            <MetricCard title="Saved Products" value={String(wishlistItems.length)} badge="Wishlist" badgeColor="bg-blue-100 text-blue-600" stagger />
            <MetricCard title="Active Orders" value={String(orderMetrics.processing + orderMetrics.shipped)} badge="In Progress" badgeColor="bg-orange-100 text-orange-600" stagger />
            <MetricCard title="Total Spend" value={formatCurrency(totalSpend)} badge="All Time" badgeColor="bg-brand-mint text-white" stagger />
          </>
        )}
      </div>

      {/* Spend Chart + Saved Suppliers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 !rounded-2xl border border-white/80 shadow-sm stagger-item flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Monthly Procurement Spend</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">Last 6 months spending overview</p>
            </div>
          </div>
          <div className="flex-1 h-56 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_SPEND_DATA} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }} width={50} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<SpendTooltip />} />
                <Bar dataKey="spend" fill="#00C49A" radius={[8, 8, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm stagger-item flex flex-col">
          <h3 className="font-bold text-slate-800 text-lg mb-4">Quick Actions</h3>
          <div className="flex flex-col gap-3 flex-1">
            <button
              onClick={() => navigate('/dashboard/buyer/rfqs')}
              className="flex items-center justify-between p-3 rounded-xl bg-white/50 border border-slate-100 hover:border-brand-mint transition-colors text-left"
            >
              <div>
                <span className="text-sm font-bold text-slate-800">Send New RFQ</span>
                <p className="text-xs text-slate-500">Request quotes from suppliers</p>
              </div>
              <ArrowRight size={16} className="text-slate-400" />
            </button>
            <button
              onClick={() => navigate('/dashboard/buyer/suppliers')}
              className="flex items-center justify-between p-3 rounded-xl bg-white/50 border border-slate-100 hover:border-brand-mint transition-colors text-left"
            >
              <div>
                <span className="text-sm font-bold text-slate-800">Browse Suppliers</span>
                <p className="text-xs text-slate-500">Find verified manufacturers</p>
              </div>
              <ArrowRight size={16} className="text-slate-400" />
            </button>
            <button
              onClick={() => navigate('/dashboard/buyer/orders')}
              className="flex items-center justify-between p-3 rounded-xl bg-white/50 border border-slate-100 hover:border-brand-mint transition-colors text-left"
            >
              <div>
                <span className="text-sm font-bold text-slate-800">Track Orders</span>
                <p className="text-xs text-slate-500">{orderMetrics.shipped} shipment{orderMetrics.shipped !== 1 ? 's' : ''} in transit</p>
              </div>
              <ArrowRight size={16} className="text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerOverview;
