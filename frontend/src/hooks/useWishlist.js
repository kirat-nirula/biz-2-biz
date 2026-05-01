import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const MOCK_WISHLIST = [
  { id: 'w1', product_id: '1', product: { id: '1', name: 'Industrial Grade Bearings', price: 120, unit: 'box', category: 'Metals', image_url: null, seller: { company_name: 'Acme Steel Co.', verified: true } }, created_at: new Date().toISOString() },
  { id: 'w2', product_id: '2', product: { id: '2', name: 'High-Temp Silicone Sealant', price: 45.5, unit: 'unit', category: 'Chemicals', image_url: null, seller: { company_name: 'ChemWorks Pvt', verified: true } }, created_at: new Date().toISOString() },
  { id: 'w3', product_id: '3', product: { id: '3', name: 'Aluminum Extrusion Profiles', price: 22, unit: 'm', category: 'Metals', image_url: null, seller: { company_name: 'AluMetal Corp', verified: false } }, created_at: new Date().toISOString() },
  { id: 'w4', product_id: '4', product: { id: '4', name: 'Servo Motor Kit 200W', price: 340, unit: 'unit', category: 'Electrical', image_url: null, seller: { company_name: 'TechVolt', verified: true } }, created_at: new Date().toISOString() },
];

const isDevMode = (user) => user?.id === 'dev-user-000';

export const useWishlist = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isDevMode(user)) {
        setItems([...MOCK_WISHLIST]);
        setLoading(false);
        return;
      }

      const { data, error: fetchErr } = await supabase
        .from('wishlists')
        .select('*, products!product_id(*, profiles!seller_id(company_name, verified))')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;
      setItems((data || []).map(w => ({
        ...w,
        product: w.products,
      })));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const addToWishlist = async (productId) => {
    try {
      if (isDevMode(user)) {
        if (!MOCK_WISHLIST.find(w => w.product_id === productId)) {
          MOCK_WISHLIST.push({ id: `w${Date.now()}`, product_id: productId, product: { id: productId, name: 'New Product' }, created_at: new Date().toISOString() });
        }
        await fetchWishlist();
        return { error: null };
      }
      const { error } = await supabase.from('wishlists').insert({ buyer_id: user.id, product_id: productId });
      if (error) throw error;
      await fetchWishlist();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      if (isDevMode(user)) {
        const idx = MOCK_WISHLIST.findIndex(w => w.product_id === productId);
        if (idx !== -1) MOCK_WISHLIST.splice(idx, 1);
        await fetchWishlist();
        return { error: null };
      }
      const { error } = await supabase.from('wishlists').delete().eq('buyer_id', user.id).eq('product_id', productId);
      if (error) throw error;
      await fetchWishlist();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const isInWishlist = (productId) => items.some(w => w.product_id === productId);

  return { items, loading, error, refetch: fetchWishlist, addToWishlist, removeFromWishlist, isInWishlist };
};
