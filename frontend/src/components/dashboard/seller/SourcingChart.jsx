import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatCurrency } from '../../../utils/exportCSV';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-brand-navy text-white rounded-xl px-3.5 py-2.5 shadow-lg border border-white/10">
      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300 mb-1.5">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-mono font-bold tabular-nums text-white">
            {entry.name === 'Revenue' ? formatCurrency(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

const SourcingChart = ({ data = [] }) => {
  const hasActivity = Array.isArray(data) && data.some((d) => Number(d.revenue) > 0 || Number(d.rfqs) > 0);

  return (
    <div className="ledger-panel p-5 sm:p-6 flex flex-col h-full">
      <div className="flex justify-between items-start mb-5 gap-3 flex-wrap">
        <div>
          <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">
            Revenue &amp; Inquiry Volume
          </h2>
          <p className="text-xs text-brand-dark/55 mt-0.5">
            RFQs received vs order revenue across the last 6 months
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-brand-dark/70 bg-surface-subtle px-3.5 py-1.5 rounded-xl border border-brand-dark/8">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-brand-mint" /> RFQs
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-sky-600" /> Revenue
          </div>
        </div>
      </div>

      {hasActivity ? (
        <div className="flex-1 h-60 min-h-[230px] min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart data={data} margin={{ top: 6, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRFQ" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00b386" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#00b386" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(9,30,46,0.07)" vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis
                yAxisId="left"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                width={52}
                tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                width={28}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#0284c7"
                strokeWidth={2.2}
                fill="url(#colorRevenue)"
                dot={{ r: 3.5, fill: '#0284c7', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 5.5, fill: '#0284c7', strokeWidth: 2, stroke: '#fff' }}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="rfqs"
                name="RFQs"
                stroke="#00b386"
                strokeWidth={2.2}
                fill="url(#colorRFQ)"
                dot={{ r: 3.5, fill: '#00b386', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 5.5, fill: '#00b386', strokeWidth: 2, stroke: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex-1 min-h-[230px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-6 py-8">
          <div className="size-11 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-dark/40 mb-3">
            <BarChart3 size={20} />
          </div>
          <p className="text-sm font-semibold text-brand-dark">No revenue or inquiry history yet</p>
          <p className="text-xs text-brand-dark/55 mt-1 max-w-xs leading-relaxed">
            Monthly trends will plot automatically as buyers submit RFQs and complete orders.
          </p>
        </div>
      )}
    </div>
  );
};

export default SourcingChart;
