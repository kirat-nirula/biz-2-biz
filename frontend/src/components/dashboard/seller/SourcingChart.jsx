import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const MOCK_CHART_DATA = [
  { month: 'Mar', rfqs: 8, quotes: 5, revenue: 12000 },
  { month: 'May', rfqs: 15, quotes: 10, revenue: 28000 },
  { month: 'Jul', rfqs: 12, quotes: 9, revenue: 22000 },
  { month: 'Sep', rfqs: 20, quotes: 14, revenue: 38000 },
  { month: 'Nov', rfqs: 18, quotes: 16, revenue: 45000 },
  { month: 'Jan', rfqs: 22, quotes: 18, revenue: 52000 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-xl px-4 py-3 shadow-lg border border-slate-100">
      <p className="text-xs font-bold text-slate-800 mb-2">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-slate-600 font-medium">{entry.name}:</span>
          <span className="font-bold text-slate-800">
            {entry.name === 'Revenue' ? `₹${entry.value.toLocaleString()}` : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

const SourcingChart = ({ data }) => {
  const chartData = data && data.length > 0 ? data : MOCK_CHART_DATA;

  return (
    <div className="lg:col-span-2 glass-card p-6 stagger-item flex flex-col relative overflow-hidden border border-white/80 shadow-sm !rounded-2xl">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-slate-800 text-lg font-bold">Revenue & Activity</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">RFQs received vs Revenue generated (6 months)</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 bg-white/60 px-4 py-2 rounded-full border border-slate-200/50 backdrop-blur-md shadow-sm">
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-brand-mint" /> RFQs</div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500" /> Revenue</div>
        </div>
      </div>

      <div className="flex-1 h-56 min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRFQ" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00C49A" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00C49A" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }}
              width={45}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="rfqs"
              name="RFQs"
              stroke="#00C49A"
              strokeWidth={2.5}
              fill="url(#colorRFQ)"
              dot={{ r: 4, fill: '#00C49A', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, fill: '#00C49A', strokeWidth: 3, stroke: '#fff' }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#3B82F6"
              strokeWidth={2.5}
              fill="url(#colorRevenue)"
              dot={{ r: 4, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, fill: '#3B82F6', strokeWidth: 3, stroke: '#fff' }}
              yAxisId={0}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SourcingChart;
