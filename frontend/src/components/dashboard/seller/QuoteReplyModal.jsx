import React, { useState } from 'react';
import { Send, IndianRupee, Clock, FileText } from 'lucide-react';
import Modal from '../../ui/Modal';
import { formatCurrency } from '../../../utils/exportCSV';

const QuoteReplyFormContent = ({ isOpen, onClose, rfq, onSubmit }) => {
  const [formData, setFormData] = useState(() => ({
    quoted_price: rfq.quoted_price ? String(rfq.quoted_price) : '',
    delivery_timeline: rfq.delivery_timeline || '',
    notes: '',
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.quoted_price || isNaN(Number(formData.quoted_price)) || Number(formData.quoted_price) <= 0) {
      errs.quoted_price = 'Enter a valid quoted amount greater than 0.';
    }
    if (!formData.delivery_timeline.trim()) {
      errs.delivery_timeline = 'Specify an estimated delivery timeline.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const res = await onSubmit?.(rfq.id, {
      quoted_price: Number(formData.quoted_price),
      delivery_timeline: formData.delivery_timeline.trim(),
      notes: formData.notes.trim(),
    });
    setSaving(false);
    if (!res?.error) {
      onClose?.();
    }
  };

  const perUnit =
    Number(formData.quoted_price) > 0 && Number(rfq.quantity) > 0
      ? Number(formData.quoted_price) / Number(rfq.quantity)
      : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<FileText size={19} />}
      title="Submit Supplier Quote"
      subtitle={`Responding to ${rfq.buyer_company || 'Buyer'} · RFQ #${String(rfq.id || '').slice(-6)}`}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-tactile px-4 py-2.5 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-muted text-xs font-semibold disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="quote-reply-form"
            disabled={saving}
            className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs disabled:opacity-60"
          >
            {saving ? (
              <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send size={14} />
            )}
            <span>{saving ? 'Sending...' : 'Send Quote'}</span>
          </button>
        </>
      }
    >
      <form id="quote-reply-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* RFQ Summary */}
        <div className="rounded-xl bg-surface-subtle border border-brand-dark/8 p-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-sm text-brand-dark">{rfq.product_name}</span>
            <span className="font-mono text-xs font-bold text-brand-mint-dark bg-brand-sage-soft px-2 py-0.5 rounded-md tabular-nums shrink-0">
              {rfq.quantity} {rfq.unit || 'units'}
            </span>
          </div>
          {rfq.target_price ? (
            <p className="font-mono text-[11px] text-brand-dark/55 tabular-nums">
              Buyer target: {formatCurrency(rfq.target_price)} / {rfq.unit || 'unit'}
            </p>
          ) : null}
          {rfq.description && (
            <p className="text-xs text-brand-dark/65 leading-relaxed mt-0.5">{rfq.description}</p>
          )}
        </div>

        {/* Quoted Price */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="quote-price" className="text-xs font-semibold text-brand-dark/75 flex items-center gap-1">
              <IndianRupee size={12} /> Total Quoted Price (₹) <span className="text-red-500">*</span>
            </label>
            {perUnit > 0 && (
              <span className="font-mono text-[11px] font-semibold text-brand-mint-dark tabular-nums">
                {formatCurrency(perUnit)} / {rfq.unit || 'unit'}
              </span>
            )}
          </div>
          <input
            id="quote-price"
            type="number"
            min="0"
            step="0.01"
            value={formData.quoted_price}
            onChange={(e) => setFormData((prev) => ({ ...prev, quoted_price: e.target.value }))}
            aria-invalid={Boolean(errors.quoted_price)}
            className={`ledger-input font-mono tabular-nums ${errors.quoted_price ? 'border-red-400 focus:border-red-500' : ''}`}
            placeholder="e.g. 45000"
          />
          {errors.quoted_price && <p className="text-xs text-red-600 font-medium">{errors.quoted_price}</p>}
        </div>

        {/* Delivery Timeline */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="quote-timeline" className="text-xs font-semibold text-brand-dark/75 flex items-center gap-1">
            <Clock size={12} /> Delivery Timeline <span className="text-red-500">*</span>
          </label>
          <input
            id="quote-timeline"
            type="text"
            value={formData.delivery_timeline}
            onChange={(e) => setFormData((prev) => ({ ...prev, delivery_timeline: e.target.value }))}
            aria-invalid={Boolean(errors.delivery_timeline)}
            className={`ledger-input ${errors.delivery_timeline ? 'border-red-400 focus:border-red-500' : ''}`}
            placeholder="e.g. 5-7 business days"
          />
          {errors.delivery_timeline && (
            <p className="text-xs text-red-600 font-medium">{errors.delivery_timeline}</p>
          )}
        </div>

        {/* Notes */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="quote-notes" className="text-xs font-semibold text-brand-dark/75">
            Terms &amp; Notes <span className="text-brand-dark/45 font-normal">(optional)</span>
          </label>
          <textarea
            id="quote-notes"
            value={formData.notes}
            onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
            rows={3}
            className="ledger-input resize-none"
            placeholder="Include warranty terms, freight details, or test certificate availability..."
          />
        </div>
      </form>
    </Modal>
  );
};

const QuoteReplyModal = ({ isOpen, onClose, rfq, onSubmit }) => {
  if (!isOpen || !rfq) return null;
  return (
    <QuoteReplyFormContent
      key={rfq.id}
      isOpen={isOpen}
      onClose={onClose}
      rfq={rfq}
      onSubmit={onSubmit}
    />
  );
};

export default QuoteReplyModal;
