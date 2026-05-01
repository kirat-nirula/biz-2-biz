import React from 'react';
import { ShoppingBag, FileSignature, MessageSquare, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { timeAgo } from '../../../utils/exportCSV';

const iconMap = {
  order: { icon: <ShoppingBag size={16} />, color: 'bg-blue-50 text-blue-500 border-blue-100' },
  rfq: { icon: <FileSignature size={16} />, color: 'bg-brand-mint/10 text-brand-mint border-brand-mint/20' },
  message: { icon: <MessageSquare size={16} />, color: 'bg-purple-50 text-purple-500 border-purple-100' },
  system: { icon: <CheckCircle size={16} />, color: 'bg-orange-50 text-orange-500 border-orange-100' },
};

const MOCK_ACTIVITIES = [
  { id: 'a1', type: 'rfq', text: 'New RFQ from ElectroCorp for Copper Wiring', link: '/dashboard/seller/inquiries', created_at: new Date(Date.now() - 1800000).toISOString() },
  { id: 'a2', type: 'order', text: 'Order ORD-2098 shipped to BuildIt Inc', link: '/dashboard/seller/orders', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 'a3', type: 'message', text: 'New message from Safety First', link: '/dashboard/seller/messages', created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: 'a4', type: 'order', text: 'Order ORD-2097 delivered successfully', link: '/dashboard/seller/orders', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'a5', type: 'rfq', text: 'Quote accepted by Machinery Hub', link: '/dashboard/seller/inquiries', created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
];

const ActivityFeed = ({ activities }) => {
  const navigate = useNavigate();
  const items = activities && activities.length > 0 ? activities : MOCK_ACTIVITIES;

  return (
    <div className="glass-card p-6 stagger-item flex flex-col border border-white/80 shadow-sm !rounded-2xl bg-white/40">
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-slate-800 font-bold text-lg">Recent Activity</h3>
        <button className="text-brand-mint hover:underline text-sm font-semibold flex items-center gap-1">
          View All <ArrowRight size={14} />
        </button>
      </div>

      <div className="flex flex-col gap-1 flex-1">
        {items.slice(0, 5).map((activity) => {
          const { icon, color } = iconMap[activity.type] || iconMap.system;
          return (
            <div
              key={activity.id}
              onClick={() => activity.link && navigate(activity.link)}
              className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/60 transition-colors cursor-pointer border border-transparent hover:border-slate-100"
            >
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${color}`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 leading-snug truncate">{activity.text}</p>
                <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                  <Clock size={10} /> {timeAgo(activity.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-8">
            <p className="text-sm text-slate-400 font-medium">No recent activity</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
