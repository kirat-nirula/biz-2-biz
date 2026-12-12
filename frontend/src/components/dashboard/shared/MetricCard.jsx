import React from 'react';

const MetricCard = ({ title, value, subValue, badge, badgeColor, icon }) => (
  <div className="ledger-panel card-lift p-5 flex flex-col justify-between gap-4">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-brand-dark/60 mb-1.5 truncate">{title}</p>
        <p className="font-display font-bold text-2xl sm:text-[1.65rem] leading-tight text-brand-dark tabular-nums tracking-tight truncate">
          {value}
        </p>
      </div>
      {icon ? (
        <div className="size-10 rounded-xl bg-brand-sage-soft border border-brand-mint/20 flex items-center justify-center text-brand-mint-dark shrink-0">
          {icon}
        </div>
      ) : null}
    </div>

    {(badge || subValue) && (
      <div className="pt-3 border-t border-brand-dark/6 flex items-center justify-between gap-2 min-h-[28px]">
        {badge ? (
          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[10.5px] font-semibold shrink-0 ${
              badgeColor || 'bg-brand-sage-soft text-brand-mint-dark'
            }`}
          >
            {badge}
          </span>
        ) : null}
        {subValue && (
          <span className="text-xs text-brand-dark/55 font-medium truncate ml-auto">
            {subValue}
          </span>
        )}
      </div>
    )}
  </div>
);

export default MetricCard;
