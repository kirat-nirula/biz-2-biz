import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Plus,
  Package,
  ClipboardList,
  ShoppingCart,
  IndianRupee,
  ArrowRight,
  AlertTriangle,
  Send,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRFQs } from '../../../hooks/useRFQs';
import { useOrders } from '../../../hooks/useOrders';
import { useProducts } from '../../../hooks/useProducts';
import { useMessages } from '../../../hooks/useMessages';
import { useToast } from '../../../contexts/ToastContext';
import MetricCard from '../../../components/dashboard/shared/MetricCard';
import SourcingChart from '../../../components/dashboard/seller/SourcingChart';
import ActivityFeed from '../../../components/dashboard/seller/SupplierList';
import QuoteReplyModal from '../../../components/dashboard/seller/QuoteReplyModal';
import StatusBadge from '../../../components/ui/StatusBadge';
import { MetricCardSkeleton } from '../../../components/ui/Skeleton';
import { formatCurrency } from '../../../utils/exportCSV';

const buildSellerMonthlySeries = (orders, rfqs) => {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      rfqs: 0,
      revenue: 0,
    });
  }
  const map = new Map(buckets.map((b) => [b.key, b]));
  (orders || []).forEach((order) => {
    const dt = new Date(order.created_at);
    const bucket = map.get(`${dt.getFullYear()}-${dt.getMonth()}`);
    if (bucket) bucket.revenue += Number(order.total_price || 0);
  });
  (rfqs || []).forEach((rfq) => {
    const dt = new Date(rfq.created_at);
    const bucket = map.get(`${dt.getFullYear()}-${dt.getMonth()}`);
    if (bucket) bucket.rfqs += 1;
  });
  return buckets;
};

const SellerOverview = () => {
  const { user, profile } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [selectedRfq, setSelectedRfq] = useState(null);
  const [restockingId, setRestockingId] = useState(null);

  const { rfqs, metrics: rfqMetrics, loading: rfqLoading, submitQuote } = useRFQs({ role: 'seller' });
  const { orders, metrics: orderMetrics, loading: orderLoading } = useOrders({ role: 'seller' });
  const { products, totalCount: productCount, loading: prodLoading, updateProduct } = useProducts({ sellerOnly: true });
  const { conversations } = useMessages();

  const isLoading = rfqLoading || orderLoading || prodLoading;

  const companyName = profile?.company_name || 'Seller Workspace';
  const gstNumber = profile?.gst_number || user?.user_metadata?.gst_number;
  const chartData = useMemo(() => buildSellerMonthlySeries(orders, rfqs), [orders, rfqs]);
  const openRfqs = useMemo(() => rfqs.filter((r) => r.status === 'new' || r.status === 'review'), [rfqs]);
  const lowStockProducts = useMemo(() => products.filter((p) => Number(p.stock) <= 50), [products]);

  const liveActivities = useMemo(() => {
    const orderEvents = (orders || []).map((o) => ({
      id: `act_ord_${o.id}`,
      type: 'order',
      text: `Order ${o.order_code || o.id.slice(-6)} (${o.status}) · ${o.product_name}`,
      link: '/dashboard/seller/orders',
      created_at: o.updated_at || o.created_at,
    }));
    const rfqEvents = (rfqs || []).map((r) => ({
      id: `act_rfq_${r.id}`,
      type: 'rfq',
      text: `RFQ from ${r.buyer_company || 'Buyer'} for ${r.quantity}x ${r.product_name}`,
      link: '/dashboard/seller/inquiries',
      created_at: r.updated_at || r.created_at,
    }));
    const msgEvents = (conversations || []).map((c) => ({
      id: `act_msg_${c.id}`,
      type: 'message',
      text: `${c.participant_name}: ${c.last_message}`,
      link: '/dashboard/seller/messages',
      created_at: c.last_message_at,
    }));
    return [...orderEvents, ...rfqEvents, ...msgEvents].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }, [orders, rfqs, conversations]);

  const handleQuickRestock = async (product) => {
    setRestockingId(product.id);
    const nextStock = Number(product.stock || 0) + 50;
    const { error } = await updateProduct(product.id, { stock: nextStock });
    if (!error) {
      toast.success(`Restocked ${product.name} to ${nextStock} ${product.unit || 'units'}.`);
    } else {
      toast.error(error);
    }
    setRestockingId(null);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark truncate">
            {companyName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs sm:text-sm text-brand-dark/60">
            <span>{[profile?.location, user?.email].filter(Boolean).join(' · ')}</span>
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
            onClick={() => navigate('/dashboard/seller/inquiries')}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-brand-dark/12 text-brand-dark text-xs font-semibold hover:bg-surface-subtle"
          >
            <ClipboardList size={15} className="text-brand-mint-dark" />
            Inquiries ({openRfqs.length})
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/seller/products')}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
          >
            <Plus size={15} />
            Manage Catalog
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
              title="Total Revenue"
              value={formatCurrency(orderMetrics.totalRevenue || 0)}
              badge={`${orders.length} orders`}
              subValue={`${orderMetrics.delivered} completed`}
              icon={<IndianRupee size={18} />}
            />
            <MetricCard
              title="Catalog SKUs"
              value={String(productCount)}
              badge={
                productCount === 0
                  ? 'Empty'
                  : lowStockProducts.length > 0
                  ? `${lowStockProducts.length} low stock`
                  : 'Healthy'
              }
              badgeColor={
                lowStockProducts.length > 0
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-brand-sage-soft text-brand-mint-dark'
              }
              subValue={productCount === 0 ? 'Add your first SKU' : 'Listed inventory'}
              icon={<Package size={18} />}
            />
            <MetricCard
              title="Open Buyer RFQs"
              value={String(rfqMetrics.active)}
              badge={`${rfqMetrics.quoted} quoted`}
              badgeColor="bg-sky-50 text-sky-800"
              subValue="Awaiting quote"
              icon={<ClipboardList size={18} />}
            />
            <MetricCard
              title="In Fulfillment"
              value={String(orderMetrics.processing + orderMetrics.shipped)}
              badge={`${orderMetrics.pending} pending`}
              subValue="Active dispatches"
              icon={<ShoppingCart size={18} />}
            />
          </>
        )}
      </div>

      {/* Incoming RFQs + Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 ledger-panel p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">
                Incoming Buyer RFQs
              </h2>
              <p className="text-xs text-brand-dark/55 mt-0.5">
                Respond with pricing and lead time to convert orders
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard/seller/inquiries')}
              className="text-xs font-semibold text-brand-mint-dark hover:underline inline-flex items-center gap-1 shrink-0"
            >
              All Inquiries <ArrowRight size={13} />
            </button>
          </div>

          {openRfqs.length === 0 ? (
            <div className="flex-1 min-h-[180px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-6 py-8">
              <div className="size-10 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-dark/35 mb-2.5">
                <ClipboardList size={18} />
              </div>
              <p className="text-sm font-semibold text-brand-dark">No open RFQs</p>
              <p className="text-xs text-brand-dark/55 mt-1 max-w-xs">
                New buyer quote requests will appear here as soon as they are submitted.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {openRfqs.slice(0, 4).map((rfq) => (
                <div
                  key={rfq.id}
                  className="p-4 rounded-xl bg-surface-subtle border border-brand-dark/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-brand-dark truncate">{rfq.product_name}</h3>
                      <StatusBadge status={rfq.status} />
                    </div>
                    <p className="text-xs text-brand-dark/60 mt-1">
                      {rfq.buyer_company} ·{' '}
                      <span className="font-mono font-semibold text-brand-dark tabular-nums">
                        {rfq.quantity} {rfq.unit || 'units'}
                      </span>
                      {rfq.target_price ? ` · Target ${formatCurrency(rfq.target_price)}/u` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRfq(rfq)}
                    className="btn-tactile shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-navy hover:bg-brand-darker text-white text-xs font-semibold"
                  >
                    <Send size={13} className="text-brand-mint-bright" />
                    Send Quote
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="lg:col-span-5 ledger-panel p-5 sm:p-6 flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-600 shrink-0" />
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">
                  Inventory Alerts
                </h2>
                <p className="text-xs text-brand-dark/55">SKUs at or below 50 units</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard/seller/products')}
              className="text-xs font-semibold text-brand-mint-dark hover:underline shrink-0"
            >
              Catalog
            </button>
          </div>

          {productCount === 0 ? (
            <div className="flex-1 min-h-[180px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-6 py-8">
              <div className="size-10 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-dark/35 mb-2.5">
                <Package size={18} />
              </div>
              <p className="text-sm font-semibold text-brand-dark">No catalog SKUs yet</p>
              <p className="text-xs text-brand-dark/55 mt-1 max-w-xs">
                Add products to your catalog to track stock thresholds and receive buyer inquiries.
              </p>
              <button
                type="button"
                onClick={() => navigate('/dashboard/seller/products')}
                className="btn-tactile mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold"
              >
                <Plus size={14} /> Add Product
              </button>
            </div>
          ) : lowStockProducts.length === 0 ? (
            <div className="flex-1 min-h-[180px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-6 py-8">
              <p className="text-sm font-semibold text-brand-dark">Stock levels healthy</p>
              <p className="text-xs text-brand-dark/55 mt-1">
                All {productCount} catalog SKU{productCount !== 1 ? 's' : ''} have more than 50 units in stock.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {lowStockProducts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-brand-dark truncate">{p.name}</h3>
                    <p className="font-mono text-[11px] text-amber-800 mt-0.5 tabular-nums">
                      Stock: {p.stock} {p.unit || 'units'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={restockingId === p.id}
                    onClick={() => handleQuickRestock(p)}
                    className="btn-tactile shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-xs font-semibold disabled:opacity-60"
                  >
                    <RefreshCw size={12} className={restockingId === p.id ? 'animate-spin' : ''} />
                    +50 Stock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Revenue Chart + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <SourcingChart data={chartData} />
        </div>
        <div className="lg:col-span-4">
          <ActivityFeed activities={liveActivities.slice(0, 5)} />
        </div>
      </div>

      <QuoteReplyModal
        rfq={selectedRfq}
        isOpen={Boolean(selectedRfq)}
        onClose={() => setSelectedRfq(null)}
        onSubmit={async (rfqId, quoteData) => {
          const res = await submitQuote(rfqId, quoteData);
          if (!res.error) {
            toast.success(`Quote sent to ${selectedRfq?.buyer_company || 'buyer'}.`);
            setSelectedRfq(null);
          } else {
            toast.error(res.error);
          }
          return res;
        }}
      />
    </div>
  );
};

export default SellerOverview;
