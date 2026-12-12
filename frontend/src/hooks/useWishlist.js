import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';

export const useWishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadWishlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/wishlist');
      setWishlist(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const addToWishlist = async (product) => {
    try {
      const res = await api.post('/wishlist', {
        product_id: product.id,
      });
      await loadWishlist();
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const removeFromWishlist = async (wishlistItemId) => {
    try {
      await api.delete(`/wishlist/${wishlistItemId}`);
      await loadWishlist();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const checkInWishlist = (productId) => {
    return wishlist.some((w) => w.product_id === productId);
  };

  return {
    wishlist,
    items: wishlist,
    loading,
    error,
    refetch: loadWishlist,
    addToWishlist,
    removeFromWishlist,
    checkInWishlist,
  };
};
