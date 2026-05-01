import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRFQs } from '../../../hooks/useRFQs';
import { useOrders } from '../../../hooks/useOrders';
import { useProducts } from '../../../hooks/useProducts';
import MetricCard from '../../../components/dashboard/shared/MetricCard';
import SourcingChart from '../../../components/dashboard/seller/SourcingChart';
import ActivityFeed from '../../../components/dashboard/seller/SupplierList';
import { MetricCardSkeleton } from '../../../components/ui/Skeleton';
import { Activity, Shield, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../../utils/exportCSV';

gsap.registerPlugin(useGSAP);

const SellerOverview = () => {
  const { user, profile } = useAuth();
  const containerRef = useRef(null);

  // Fetch real metrics from hooks
  const { metrics: rfqMetrics, loading: rfqLoading } = useRFQs({ role: 'seller' });
  const { metrics: orderMetrics, loading: orderLoading } = useOrders({ role: 'seller' });
  const { totalCount: productCount, loading: prodLoading } = useProducts({ sellerOnly: true });

  const isLoading = rfqLoading || orderLoading || prodLoading;

  useGSAP(() => {
    if (isLoading) return;
    gsap.fromTo(
      ".stagger-item",
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.08,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform"
      }
    );
  }, { scope: containerRef, dependencies: [isLoading] });

  const companyName = profile?.company_name || 'Acme Seller Corp';

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-8">
      {/* Header */}
      <div className="stagger-item">
        <h1 className="text-3xl font-extrabold text-slate-800 mb-1 tracking-tight">
          Welcome, {user?.email?.split('@')[0] || 'Seller'}
        </h1>
        <p className="text-slate-500 font-medium">{companyName} Dashboard</p>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
              title="Active RFQs"
              value={String(rfqMetrics.active)}
              subValue="Requests to quote"
              stagger
            />
            <MetricCard
              title="Quoted"
              value={String(rfqMetrics.quoted)}
              badge={rfqMetrics.total > 0 ? `${Math.round((rfqMetrics.quoted / rfqMetrics.total) * 100)}%` : '0%'}
              badgeColor="bg-orange-100 text-orange-600"
              stagger
            />
            <MetricCard
              title="Completed Orders"
              value={String(orderMetrics.delivered)}
              badge={orderMetrics.processing > 0 ? `${orderMetrics.processing} pending` : ''}
              badgeColor="bg-blue-100 text-blue-600"
              stagger
            />
            <MetricCard
              title="Total Revenue"
              value={formatCurrency(orderMetrics.totalRevenue)}
              badge="+12%"
              badgeColor="bg-brand-mint text-white"
              stagger
            />
          </>
        )}
      </div>

      {/* Chart & Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SourcingChart />
        <ActivityFeed />
      </div>

      {/* Bottom Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 stagger-item flex items-center justify-between border border-white/80 shadow-sm !rounded-2xl">
          <div>
            <h4 className="text-3xl font-bold text-slate-800 mb-1">{productCount}</h4>
            <p className="text-xs text-slate-500 font-semibold tracking-wide uppercase">Active Products</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 shadow-sm">
            <Shield size={20} />
          </div>
        </div>

        <div className="glass-card p-6 stagger-item flex items-center justify-between border border-white/80 shadow-sm !rounded-2xl">
          <div>
            <h4 className="text-3xl font-bold text-slate-800 mb-1">
              {rfqMetrics.total > 0 ? `${Math.round((rfqMetrics.quoted / rfqMetrics.total) * 100)}%` : '—'}
            </h4>
            <p className="text-xs text-slate-500 font-semibold tracking-wide uppercase">Response Rate</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-brand-mint/10 border border-brand-mint/20 flex items-center justify-center text-brand-mint shadow-sm">
            <Activity size={20} />
          </div>
        </div>

        <div className="glass-card p-6 stagger-item flex items-center justify-between border border-white/80 shadow-sm !rounded-2xl">
          <div>
            <h4 className="text-3xl font-bold text-slate-800 mb-1">{rfqMetrics.total}</h4>
            <p className="text-xs text-slate-500 font-semibold tracking-wide uppercase">Total RFQs Received</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-500 shadow-sm">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerOverview;
