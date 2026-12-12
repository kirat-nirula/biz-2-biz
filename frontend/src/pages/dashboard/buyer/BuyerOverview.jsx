import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Plus,
  Building2,
  FileSearch,
  ShoppingCart,
  Star,
  IndianRupee,
  ArrowRight,
  CheckCircle2,
  Package,
  BarChart3,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useAuth } from '../../../contexts/AuthContext';
import { useRFQs } from '../../../hooks/useRFQs';
import { useOrders } from '../../../hooks/useOrders';
import { useWishlist } from '../../../hooks/useWishlist';
import { useToast } from '../../../contexts/ToastContext';
import MetricCard from '../../../components/dashboard/shared/MetricCard';
import CreateRFQModal from '../../../components/dashboard/buyer/CreateRFQModal';
import StatusBadge from '../../../components/ui/StatusBadge';
import { MetricCardSkeleton } from '../../../components/ui/Skeleton';
import { formatCurrency } from '../../../utils/exportCSV';

const buildMonthlySpend = (orders) => {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      spend: 0,
    });
  }
  const map = new Map(buckets.map((b) => [b.key, b]));
  (orders || []).forEach((order) => {
    const dt = new Date(order.created_at);
    const bucket = map.get(`${dt.getFullYear()}-${dt.getMonth()}`);
    if (bucket) bucket.spend += Number(order.total_price || 0);
  });
  return buckets;
};

const SpendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-brand-navy text-white rounded-xl px-3.5 py-2.5 shadow-lg border border-white/10">
      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">{label}</p>
      <p className="font-mono font-bold text-sm text-brand-mint-bright tabular-nums mt-0.5">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

const BuyerOverview = () => {
  const { user, profile } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [rfqModalOpen, setRfqModalOpen] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);

  const { rfqs, metrics: rfqMetrics, loading: rfqLoading, createRFQ, refetch: refetchRFQs } = useRFQs({ role: 'buyer' });
  const { metrics: orderMetrics, orders, loading: orderLoading, createOrder } = useOrders({ role: 'buyer' });
  const { items: wishlistItems, loading: wishLoading } = useWishlist();

  const isLoading = rfqLoading || orderLoading || wishLoading;

  const companyName = profile?.company_name || 'Buyer Workspace';
  const gstNumber = profile?.gst_number || user?.user_metadata?.gst_number;
  const totalSpend = orders.reduce((sum, o) => sum + Number(o.total_price || 0), 0);
  const spendData = useMemo(() => buildMonthlySpend(orders), [orders]);
  const hasSpendActivity = useMemo(() => spendData.some((b) => b.spend > 0), [spendData]);
  const quotedRfqs = useMemo(() => rfqs.filter((r) => r.status === 'quoted'), [rfqs]);

  const handleQuickAcceptQuote = async (rfq) => {
    setAcceptingId(rfq.id);
    const { error: orderErr } = await createOrder({
      rfq_id: rfq.id,
      product_name: rfq.product_name,
      quantity: Number(rfq.quantity || 1),
    });
    if (!orderErr) {
      await refetchRFQs();
      toast.success(`Quote accepted. Order placed for ${rfq.product_name}.`);
    } else {
      toast.error(orderErr);
    }
    setAcceptingId(null);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark truncate">
            {companyName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs sm:text-sm text-brand-dark/60">
            <span>
              {[profile?.location, user?.email].filter(Boolean).join(' · ')}
            </span>
            {gstNumber && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-brand-mint-dark bg-brand-sage-soft border border-brand-mint/20 px-2.5 py-0.5 rounded-full">
                <ShieldCheck size={12} /> GSTIN {gstNumber}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard/buyer/suppliers')}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-brand-dark/12 text-brand-dark text-xs font-semibold hover:bg-surface-subtle"
          >
            <Building2 size={15} className="text-brand-mint-dark" />
            Marketplace
          </button>
          <button
            type="button"
            onClick={() => setRfqModalOpen(true)}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
          >
            <Plus size={15} />
            Issue New RFQ
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </>
        ) : (
          <>
            <MetricCard
              title="Total RFQs"
              value={String(rfqMetrics.total)}
              badge={`${rfqMetrics.quoted} quoted`}
              subValue={`${rfqMetrics.active} open`}
              icon={<FileSearch size={18} />}
            />
            <MetricCard
              title="Active Orders"
              value={String(orderMetrics.processing + orderMetrics.shipped)}
              badge={`${orderMetrics.delivered} delivered`}
              badgeColor="bg-sky-50 text-sky-800"
              subValue={`${orders.length} total POs`}
              icon={<ShoppingCart size={18} />}
            />
            <MetricCard
              title="Saved Wishlist"
              value={String(wishlistItems.length)}
              badge={wishlistItems.length > 0 ? 'Shortlisted' : 'Empty'}
              badgeColor="bg-amber-50 text-amber-800"
              subValue="Ready to quote"
              icon={<Star size={18} />}
            />
            <MetricCard
              title="Total Spend"
              value={formatCurrency(totalSpend)}
              badge={orders.length > 0 ? `${orders.length} orders` : 'No orders'}
              subValue={gstNumber ? 'GSTIN on file' : 'Add GSTIN in Settings'}
              icon={<IndianRupee size={18} />}
            />
          </>
        )}
      </div>

      {/* Analytics + Actionable Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Procurement Spend */}
        <div className="lg:col-span-7 ledger-panel p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">
                Monthly Procurement Spend
              </h2>
              <p className="text-xs text-brand-dark/55 mt-0.5">
                Purchase order totals across the last 6 months
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard/buyer/orders')}
              className="text-xs font-semibold text-brand-mint-dark hover:underline inline-flex items-center gap-1 shrink-0"
            >
              All Orders <ArrowRight size={13} />
            </button>
          </div>

          {hasSpendActivity ? (
            <div className="h-60 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={spendData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(9,30,46,0.07)" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`)}
                  />
                  <Tooltip content={<SpendTooltip />} />
                  <Bar dataKey="spend" fill="#00b386" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 min-h-[220px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-6 py-8">
              <div className="size-11 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-dark/40 mb-3">
                <BarChart3 size={20} />
              </div>
              <p className="text-sm font-semibold text-brand-dark">No spend data yet</p>
              <p className="text-xs text-brand-dark/55 mt-1 max-w-xs leading-relaxed">
                Monthly purchase order spend will plot here automatically once your first order is placed.
              </p>
            </div>
          )}
        </div>

        {/* Actionable Quoted RFQs */}
        <div className="lg:col-span-5 ledger-panel p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">
                Quotes Ready for Review
              </h2>
              <p className="text-xs text-brand-dark/55 mt-0.5">
                Accept supplier bids to convert them into orders
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard/buyer/rfqs')}
              className="text-xs font-semibold text-brand-mint-dark hover:underline shrink-0"
            >
              View All
            </button>
          </div>

          {quotedRfqs.length === 0 ? (
            <div className="flex-1 min-h-[220px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-6 py-8">
              <div className="size-11 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-dark/40 mb-3">
                <FileSearch size={20} />
              </div>
              <p className="text-sm font-semibold text-brand-dark">No pending quotes</p>
              <p className="text-xs text-brand-dark/55 mt-1 max-w-xs">
                Issue an RFQ to invite pricing and delivery timelines from registered suppliers.
              </p>
              <button
                type="button"
                onClick={() => setRfqModalOpen(true)}
                className="btn-tactile mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold"
              >
                <Plus size={14} /> Issue New RFQ
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {quotedRfqs.slice(0, 3).map((rfq) => {
                const perUnit = rfq.quantity ? Number(rfq.quoted_price || 0) / Number(rfq.quantity) : 0;
                return (
                  <div
                    key={rfq.id}
                    className="p-4 rounded-xl bg-surface-subtle border border-brand-dark/8 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-brand-dark truncate">{rfq.product_name}</h3>
                        <p className="text-xs text-brand-dark/60 truncate mt-0.5">
                          {[rfq.vendor, `${rfq.quantity} ${rfq.unit || 'units'}`, rfq.delivery_timeline]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-xs font-bold text-brand-mint-dark tabular-nums block">
                          {formatCurrency(rfq.quoted_price)}
                        </span>
                        {perUnit > 0 && (
                          <span className="font-mono text-[10px] text-brand-dark/45 tabular-nums">
                            {formatCurrency(perUnit)}/u
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={acceptingId === rfq.id}
                      onClick={() => handleQuickAcceptQuote(rfq)}
                      className="btn-tactile w-full py-2 rounded-xl bg-brand-navy hover:bg-brand-darker text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60"
                    >
                      <CheckCircle2 size={14} className="text-brand-mint-bright" />
                      {acceptingId === rfq.id ? 'Creating Order...' : 'Accept Quote & Place Order'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Purchase Orders Table */}
      <div className="ledger-panel overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-brand-dark/8 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">
              Recent Purchase Orders
            </h2>
            <p className="text-xs text-brand-dark/55 mt-0.5">
              Latest order activity and fulfillment status
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard/buyer/orders')}
            className="text-xs font-semibold text-brand-mint-dark hover:underline inline-flex items-center gap-1 shrink-0"
          >
            Manage Orders <ArrowRight size={13} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-brand-dark/8 font-mono text-[10.5px] uppercase tracking-wider text-brand-dark/55">
                <th className="py-3 px-5">Order</th>
                <th className="py-3 px-4">Product &amp; Supplier</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark/6 text-sm">
              {orders.slice(0, 5).map((order) => (
                <tr
                  key={order.id}
                  onClick={() => navigate('/dashboard/buyer/orders')}
                  className="hover:bg-surface-subtle/80 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5 font-mono text-xs font-semibold text-brand-dark">
                    {order.order_code || order.id.slice(-8)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-brand-dark text-sm">{order.product_name}</div>
                    <div className="text-xs text-brand-dark/55">{order.vendor || 'Registered Supplier'}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-brand-dark/80">
                    {order.quantity}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs font-bold tabular-nums text-brand-dark">
                    {formatCurrency(order.total_price)}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
              {!isLoading && orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center px-6">
                    <div className="size-11 rounded-xl bg-surface-subtle border border-brand-dark/10 flex items-center justify-center text-brand-dark/40 mx-auto mb-2.5">
                      <Package size={20} />
                    </div>
                    <p className="text-sm font-semibold text-brand-dark">No purchase orders yet</p>
                    <p className="text-xs text-brand-dark/55 mt-1">
                      Browse the Marketplace or accept a supplier quote to create your first order.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CreateRFQModal
        isOpen={rfqModalOpen}
        onClose={() => setRfqModalOpen(false)}
        onSubmit={async (payload) => {
          const res = await createRFQ(payload);
          if (!res.error) {
            toast.success('RFQ submitted to registered suppliers.');
          } else {
            toast.error(res.error);
          }
          return res;
        }}
      />
    </div>
  );
};

export default BuyerOverview;
