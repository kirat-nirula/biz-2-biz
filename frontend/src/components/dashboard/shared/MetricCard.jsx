import React from 'react';

const MetricCard = ({ title, value, subValue, badge, badgeColor, stagger }) => (
  <div className={`glass-card p-6 flex flex-col border border-white/80 shadow-sm !rounded-2xl ${stagger ? 'stagger-item' : ''}`}>
    <div className="flex justify-between items-start mb-6">
      <h3 className="text-[40px] leading-none font-bold text-slate-800">{value}</h3>
      {badge && (
        <div className={`px-2 py-1 rounded-md text-xs font-bold ${badgeColor}`}>
          {badge}
        </div>
      )}
    </div>
    <div className="mt-auto flex items-center gap-2">
      <span className="text-sm font-semibold text-slate-600">{title}</span>
      {subValue && <span className="text-xs text-slate-400 hidden xl:inline ml-auto font-medium">{subValue}</span>}
    </div>
  </div>
);

export default MetricCard;
