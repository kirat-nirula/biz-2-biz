import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const MOCK_REVIEWS = [
  { id: 'r1', reviewer_id: 'buyer-001', seller_id: 'seller-001', product_id: '1', rating: 5, comment: 'Excellent quality and fast delivery!', reviewer_name: 'ElectroCorp', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 'r2', reviewer_id: 'buyer-002', seller_id: 'seller-001', product_id: '1', rating: 4, comment: 'Good product, slightly delayed shipment', reviewer_name: 'BuildIt Inc', created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
  { id: 'r3', reviewer_id: 'buyer-003', seller_id: 'seller-002', product_id: '2', rating: 5, comment: 'Best steel supplier we have worked with', reviewer_name: 'Machinery Hub', created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
];

const isDevMode = (user) => user?.id === 'dev-user-000';

export const useReviews = (options = {}) => {
  const { user } = useAuth();
  const { sellerId, productId } = options;

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isDevMode(user)) {
        let filtered = [...MOCK_REVIEWS];
        if (sellerId) filtered = filtered.filter(r => r.seller_id === sellerId);
        if (productId) filtered = filtered.filter(r => r.product_id === productId);
        setReviews(filtered);
        setLoading(false);
        return;
      }

      let query = supabase.from('reviews').select('*, profiles!reviewer_id(company_name)');
      if (sellerId) query = query.eq('seller_id', sellerId);
      if (productId) query = query.eq('product_id', productId);
      query = query.order('created_at', { ascending: false });

      const { data, error: fetchErr } = await query;
      if (fetchErr) throw fetchErr;
      setReviews(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, sellerId, productId]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const createReview = async (reviewData) => {
    try {
      if (isDevMode(user)) {
        const newReview = { id: `r${Date.now()}`, reviewer_id: user.id, created_at: new Date().toISOString(), ...reviewData };
        MOCK_REVIEWS.unshift(newReview);
        await fetchReviews();
        return { data: newReview, error: null };
      }

      const { data, error } = await supabase.from('reviews').insert({ ...reviewData, reviewer_id: user.id }).select().single();
      if (error) throw error;
      await fetchReviews();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const averageRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;

  return { reviews, averageRating, totalReviews: reviews.length, loading, error, refetch: fetchReviews, createReview };
};
