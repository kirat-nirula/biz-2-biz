import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';


// ── Compute display status from stock ───────────────────────────────
export const getProductStatus = (stock) => {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 50) return 'Low Stock';
  return 'Active';
};

// ── Main Hook ───────────────────────────────────────────────────────
export const useProducts = (options = {}) => {
  const { user } = useAuth();
  const { sellerOnly = false, searchQuery = '', categoryFilter = '', statusFilter = '', sortBy = 'newest', page = 1, pageSize = 10 } = options;

  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // ── Real Supabase query ──
      let query = supabase.from('products').select('*, profiles!seller_id(company_name, verified)', { count: 'exact' });

      if (sellerOnly && user?.id) {
        query = query.eq('seller_id', user.id);
      }
      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,category.ilike.%${searchQuery}%`);
      }
      if (categoryFilter) {
        query = query.eq('category', categoryFilter);
      }

      // Sort
      switch (sortBy) {
        case 'price_asc': query = query.order('price', { ascending: true }); break;
        case 'price_desc': query = query.order('price', { ascending: false }); break;
        case 'name_asc': query = query.order('name', { ascending: true }); break;
        case 'oldest': query = query.order('created_at', { ascending: true }); break;
        default: query = query.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error: fetchErr, count } = await query;

      if (fetchErr) throw fetchErr;
      setProducts(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      console.error('useProducts fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, sellerOnly, searchQuery, categoryFilter, statusFilter, sortBy, page, pageSize]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── CRUD Operations ──────────────────────────────────────────────

  const createProduct = async (productData) => {
    try {
      const { data, error } = await supabase.from('products').insert({ ...productData, seller_id: user.id }).select().single();
      if (error) throw error;
      await fetchProducts();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single();
      if (error) throw error;
      await fetchProducts();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const deleteProduct = async (id) => {
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      await fetchProducts();
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const uploadProductImage = async (file) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
      return { url: publicUrl, error: null };
    } catch (err) {
      return { url: null, error: err.message };
    }
  };

  // ── Unique categories for filter dropdowns ──
  const categories = [...new Set(products.map(p => p.category))].sort();

  return {
    products,
    totalCount,
    loading,
    error,
    categories,
    totalPages: Math.ceil(totalCount / pageSize),
    refetch: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
  };
};
