import React, { useState } from 'react';
import { Star, MessageSquare, Save, X } from 'lucide-react';
import { useReviews } from '../../../hooks/useReviews';
import { useToast } from '../../../contexts/ToastContext';

const ReviewModal = ({ isOpen, onClose, order }) => {
  const { addReview } = useReviews();
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !order) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    const { error } = await addReview({
      seller_id: order.seller_id || order.vendor_id, // Ensure this field exists in order
      rating,
      comment,
      order_id: order.id
    });

    if (error) {
      toast.error(`Failed to submit review: ${error}`);
    } else {
      toast.success('Thank you for your feedback! Review submitted.');
      onClose();
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-card-dark w-full max-w-md p-8 flex flex-col gap-6 shadow-2xl animate-in fade-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-white">Rate Supplier</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="text-center">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">How was your experience with {order.vendor}?</p>
          <div className="flex items-center justify-center gap-2 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
                className="transition-transform active:scale-90"
              >
                <Star 
                  size={36} 
                  className={`transition-colors duration-200 ${
                    (hover || rating) >= star ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                  }`} 
                />
              </button>
            ))}
          </div>
          <p className="text-xs font-black text-amber-400 uppercase tracking-tighter">
            {rating === 5 ? 'Excellent' : rating === 4 ? 'Very Good' : rating === 3 ? 'Average' : rating === 2 ? 'Poor' : 'Terrible'}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1">
            <MessageSquare size={12} /> Your Feedback (Optional)
          </label>
          <textarea 
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="p-4 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-brand-mint text-white text-sm font-medium resize-none transition-all h-24"
            placeholder="Tell us about the product quality, delivery speed..."
          />
        </div>

        <button 
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-4 bg-brand-mint text-white rounded-xl font-black text-sm shadow-lg shadow-brand-mint/20 hover:bg-brand-mint/90 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          {submitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save size={18} />
              Submit Review
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ReviewModal;
