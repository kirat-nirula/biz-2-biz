import { useState, useCallback, useEffect } from 'react';
import { api } from '../lib/api';

export const getProductStatus = (stock) => {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 50) return 'Low Stock';
  return 'Active';
};

export const useProducts = (options = {}) => {
  const { sellerOnly, searchQuery = '', categoryFilter = '', statusFilter = '', sortBy = 'newest' } = options;
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (sellerOnly) params.set('sellerOnly', 'true');
      if (searchQuery) params.set('search', searchQuery);
      if (categoryFilter) params.set('category', categoryFilter);
      if (statusFilter) params.set('status', statusFilter);
      if (sortBy) params.set('sortBy', sortBy);

      const res = await api.get(`/products?${params.toString()}`);
      setProducts(res.data || []);
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sellerOnly, searchQuery, categoryFilter, statusFilter, sortBy]);

  useEffect(() => {
    loadProducts();
    const handleSync = () => loadProducts();
    window.addEventListener('biz_products_updated', handleSync);
    return () => window.removeEventListener('biz_products_updated', handleSync);
  }, [loadProducts]);

  const createProduct = async (data) => {
    try {
      const res = await api.post('/products', data);
      window.dispatchEvent(new Event('biz_products_updated'));
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      const res = await api.patch(`/products/${id}`, updates);
      window.dispatchEvent(new Event('biz_products_updated'));
      return { data: res.data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      window.dispatchEvent(new Event('biz_products_updated'));
      return { error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const uploadProductImage = async (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve({ url: e.target.result, error: null });
      reader.onerror = () => resolve({ url: null, error: 'Failed to read file' });
      reader.readAsDataURL(file);
    });
  };

  return {
    products,
    totalCount: products.length,
    loading,
    error,
    categories,
    totalPages: Math.max(1, Math.ceil(products.length / (options.pageSize || 10))),
    refetch: loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
  };
};
