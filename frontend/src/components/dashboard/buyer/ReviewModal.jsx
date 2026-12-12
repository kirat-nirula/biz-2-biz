import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { useReviews } from '../../../hooks/useReviews';
import { useToast } from '../../../contexts/ToastContext';
import Modal from '../../ui/Modal';

const RATING_LABELS = {
  5: 'Excellent',
  4: 'Very Good',
  3: 'Satisfactory',
  2: 'Below Expectations',
  1: 'Poor',
};

const ReviewModal = ({ isOpen, onClose, order }) => {
  const { addReview } = useReviews();
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!order) return null;

  const activeRating = hover || rating;

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!order.seller_id && !order.vendor_id) {
      toast.error('Supplier reference missing on this order.');
      return;
    }
    setSubmitting(true);
    const { error } = await addReview({
      seller_id: order.seller_id || order.vendor_id,
      rating,
      comment,
      order_id: order.id,
    });
    setSubmitting(false);

    if (error) {
      toast.error(`Failed to submit review: ${error}`);
    } else {
      toast.success('Review submitted successfully.');
      setComment('');
      setRating(5);
      onClose?.();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      icon={<Star size={19} />}
      title="Rate Supplier"
      subtitle={order.vendor ? `Share your fulfillment experience with ${order.vendor}` : 'Share your order feedback'}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn-tactile px-4 py-2.5 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-muted text-xs font-semibold disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="supplier-review-form"
            disabled={submitting}
            className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs disabled:opacity-60"
          >
            {submitting ? (
              <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send size={14} />
            )}
            <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
          </button>
        </>
      }
    >
      <form id="supplier-review-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="p-4 rounded-xl bg-surface-subtle border border-brand-dark/8 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} out of 5 stars`}
                className="btn-tactile p-1.5 rounded-lg hover:bg-white"
              >
                <Star
                  size={28}
                  className={`transition-colors duration-150 ${
                    activeRating >= star ? 'text-amber-400 fill-amber-400' : 'text-brand-dark/20'
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-700">
            {activeRating} / 5 · {RATING_LABELS[activeRating]}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="review-comment" className="text-xs font-semibold text-brand-dark/75">
            Feedback <span className="text-brand-dark/45 font-normal">(optional)</span>
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="ledger-input resize-none"
            placeholder="Comment on material quality, documentation, or delivery timeliness..."
          />
        </div>
      </form>
    </Modal>
  );
};

export default ReviewModal;
