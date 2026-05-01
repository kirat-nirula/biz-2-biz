import React, { useState } from 'react';
import { X, Save, DollarSign, Clock, FileText } from 'lucide-react';

const QuoteReplyModal = ({ isOpen, onClose, rfq, onSubmit }) => {
  const [formData, setFormData] = useState({ quoted_price: '', delivery_timeline: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!isOpen || !rfq) return null;

  const validate = () => {
    const errs = {};
    if (!formData.quoted_price || isNaN(Number(formData.quoted_price)) || Number(formData.quoted_price) <= 0) {
      errs.quoted_price = 'Please enter a valid price';
    }
    if (!formData.delivery_timeline.trim()) {
      errs.delivery_timeline = 'Please specify delivery timeline';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    await onSubmit(rfq.id, {
      quoted_price: Number(formData.quoted_price),
      delivery_timeline: formData.delivery_timeline,
      notes: formData.notes,
    });
    setSaving(false);
    setFormData({ quoted_price: '', delivery_timeline: '', notes: '' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-card-dark w-full max-w-md p-8 flex flex-col gap-5 shadow-2xl animate-in fade-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-white">Send Quote</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        {/* RFQ Summary */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold text-brand-mint bg-brand-mint/10 px-2 py-0.5 rounded border border-brand-mint/20">{rfq.id}</span>
            <span className="text-xs text-slate-400 font-semibold">{rfq.buyer_company || 'Buyer'}</span>
          </div>
          <p className="text-sm text-white font-semibold">{rfq.quantity}x {rfq.product_name}</p>
          {rfq.description && <p className="text-xs text-slate-400 mt-1">{rfq.description}</p>}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1">
              <DollarSign size={12} /> Quoted Price (Total) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.quoted_price}
              onChange={e => setFormData({ ...formData, quoted_price: e.target.value })}
              className={`bg-white/5 border ${errors.quoted_price ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
              placeholder="e.g. 25000"
            />
            {errors.quoted_price && <span className="text-xs text-red-400 font-medium">{errors.quoted_price}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1">
              <Clock size={12} /> Delivery Timeline *
            </label>
            <input
              type="text"
              value={formData.delivery_timeline}
              onChange={e => setFormData({ ...formData, delivery_timeline: e.target.value })}
              className={`bg-white/5 border ${errors.delivery_timeline ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
              placeholder="e.g. 2-3 weeks"
            />
            {errors.delivery_timeline && <span className="text-xs text-red-400 font-medium">{errors.delivery_timeline}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1">
              <FileText size={12} /> Additional Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors resize-none h-20"
              placeholder="e.g. Includes free installation"
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full py-4 rounded-xl bg-brand-mint text-white font-extrabold flex items-center justify-center gap-2 hover:bg-brand-mint/90 transition-all shadow-lg active:scale-[0.98] disabled:opacity-60"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save size={20} />
              <span>Submit Quote</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default QuoteReplyModal;
