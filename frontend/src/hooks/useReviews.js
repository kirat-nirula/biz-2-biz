import { useState, useCallback, useEffect, useMemo } from 'react';
import { api } from '../lib/api';

export const computeRatingStats = (list) => {
  const count = list.length;
  if (count === 0) {
    return { average: 0, count: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
  }
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  list.forEach((r) => {
    const val = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
    sum += Number(r.rating) || 0;
    breakdown[val] = (breakdown[val] || 0) + 1;
  });
  return {
    average: Number((sum / count).toFixed(1)),
    count,
    breakdown,
  };
};

export const useReviews = (sellerId) => {
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/reviews');
      setAllReviews(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const reviews = useMemo(() => {
    if (!sellerId) return allReviews;
    return allReviews.filter((r) => r.seller_id === sellerId);
  }, [allReviews, sellerId]);

  const stats = useMemo(() => computeRatingStats(reviews), [reviews]);

  const getSellerRating = useCallback(
    (targetSellerId) => {
      const sellerReviews = allReviews.filter((r) => r.seller_id === targetSellerId);
      return computeRatingStats(sellerReviews);
    },
    [allReviews]
  );

  const addReview = async ({ seller_id, product_id = null, rating, comment = '', order_id = null }) => {
    try {
      const res = await api.post('/reviews', {
        seller_id,
        product_id,
        order_id,
        rating: Number(rating),
        comment: comment.trim(),
      });
      await fetchReviews();
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  return {
    reviews,
    allReviews,
    loading,
    error,
    averageRating: stats.average,
    reviewCount: stats.count,
    ratingBreakdown: stats.breakdown,
    getSellerRating,
    refetch: fetchReviews,
    addReview,
  };
};
