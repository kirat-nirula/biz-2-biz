import React from 'react';
import { ShoppingBag, FileSignature, MessageSquare, CheckCircle2, Clock, ArrowRight, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { timeAgo } from '../../../utils/exportCSV';

const iconMap = {
  order: { icon: <ShoppingBag size={15} />, color: 'bg-sky-50 text-sky-700 border-sky-200' },
  rfq: { icon: <FileSignature size={15} />, color: 'bg-brand-sage-soft text-brand-mint-dark border-brand-mint/25' },
  message: { icon: <MessageSquare size={15} />, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  system: { icon: <CheckCircle2 size={15} />, color: 'bg-surface-subtle text-brand-dark/65 border-brand-dark/10' },
};

const ActivityFeed = ({ activities = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="ledger-panel p-5 sm:p-6 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4 gap-2">
        <div>
          <h2 className="font-display font-bold text-base sm:text-lg text-brand-dark">Recent Activity</h2>
          <p className="text-xs text-brand-dark/55 mt-0.5">Live account events</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard/seller/orders')}
          className="text-xs font-semibold text-brand-mint-dark hover:underline inline-flex items-center gap-1 shrink-0"
        >
          Orders <ArrowRight size={13} />
        </button>
      </div>

      {activities.length === 0 ? (
        <div className="flex-1 min-h-[220px] rounded-xl border border-dashed border-brand-dark/12 bg-surface-subtle flex flex-col items-center justify-center text-center px-5 py-8">
          <div className="size-10 rounded-xl bg-white border border-brand-dark/10 flex items-center justify-center text-brand-dark/35 mb-2.5">
            <Activity size={18} />
          </div>
          <p className="text-xs font-semibold text-brand-dark">No recent activity</p>
          <p className="text-[11px] text-brand-dark/50 mt-1">
            Orders, inquiries, and messages will log here in real time.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5 flex-1">
          {activities.slice(0, 5).map((activity) => {
            const { icon, color } = iconMap[activity.type] || iconMap.system;
            return (
              <button
                type="button"
                key={activity.id}
                onClick={() => activity.link && navigate(activity.link)}
                className="w-full text-left flex items-start gap-3 p-2.5 rounded-xl hover:bg-surface-subtle transition-colors border border-transparent hover:border-brand-dark/8"
              >
                <div className={`size-8 rounded-lg border flex items-center justify-center shrink-0 ${color}`}>
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-brand-dark leading-snug line-clamp-2">
                    {activity.text}
                  </p>
                  <p className="font-mono text-[10px] text-brand-dark/45 flex items-center gap-1 mt-1">
                    <Clock size={10} /> {timeAgo(activity.created_at)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActivityFeed;
