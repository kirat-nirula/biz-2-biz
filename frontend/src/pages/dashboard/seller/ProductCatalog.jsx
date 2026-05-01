import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Search, Filter, FileEdit, Trash2, Pause, Play, X, Save, Upload, Image, ChevronLeft, ChevronRight, ArrowUpDown, Download } from 'lucide-react';
import { useProducts, getProductStatus } from '../../../hooks/useProducts';
import { useToast } from '../../../contexts/ToastContext';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import { formatCurrency, exportToCSV } from '../../../utils/exportCSV';

// ── Status Badge Styles ──────────────────────────────────────────
const getStatusBadge = (status) => {
  switch(status) {
    case 'Active': return 'bg-brand-mint/20 text-brand-mint border border-brand-mint/30';
    case 'Low Stock': return 'bg-orange-100 text-orange-600 border border-orange-200';
    case 'Out of Stock': return 'bg-red-100 text-red-600 border border-red-200';
    case 'Paused': return 'bg-slate-100 text-slate-500 border border-slate-200';
    default: return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
};

// ── Product Modal (Add/Edit) ────────────────────────────────────
const ProductModal = ({ isOpen, onClose, onSave, product, onUploadImage, saving }) => {
  const [formData, setFormData] = useState({ name: '', category: '', stock: '', price: '', unit: 'unit', description: '', image_url: '' });
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        category: product.category || '',
        stock: product.stock ?? '',
        price: product.price ?? '',
        unit: product.unit || 'unit',
        description: product.description || '',
        image_url: product.image_url || '',
      });
      setImagePreview(product.image_url || null);
    } else {
      setFormData({ name: '', category: '', stock: '', price: '', unit: 'unit', description: '', image_url: '' });
      setImagePreview(null);
    }
    setErrors({});
  }, [product, isOpen]);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Product name is required';
    if (!formData.category.trim()) errs.category = 'Category is required';
    if (formData.price === '' || isNaN(Number(formData.price)) || Number(formData.price) < 0) errs.price = 'Valid price is required';
    if (formData.stock === '' || isNaN(Number(formData.stock)) || Number(formData.stock) < 0) errs.stock = 'Valid stock number is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, image: 'Image must be under 5MB' }));
      return;
    }
    setUploading(true);
    setImagePreview(URL.createObjectURL(file));
    const { url, error } = await onUploadImage(file);
    setUploading(false);
    if (error) {
      setErrors(prev => ({ ...prev, image: error }));
    } else {
      setFormData(prev => ({ ...prev, image_url: url }));
    }
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-card-dark w-full max-w-lg p-8 flex flex-col gap-5 shadow-2xl animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-extrabold text-white">{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="p-2 lg:hover:bg-white/10 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        {/* Image Upload Zone */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Product Image</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-36 rounded-xl border-2 border-dashed border-white/20 hover:border-brand-mint/50 transition-colors flex items-center justify-center cursor-pointer overflow-hidden relative bg-white/5"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <Upload size={24} />
                <span className="text-xs font-semibold">Click to upload (max 5MB)</span>
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          {errors.image && <span className="text-xs text-red-400 font-medium">{errors.image}</span>}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Product Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className={`bg-white/5 border ${errors.name ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
              placeholder="e.g. Industrial Steel Pipes"
            />
            {errors.name && <span className="text-xs text-red-400 font-medium">{errors.name}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Category *</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
              className={`bg-white/5 border ${errors.category ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
              placeholder="e.g. Metals, Machinery, Electrical"
            />
            {errors.category && <span className="text-xs text-red-400 font-medium">{errors.category}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors resize-none h-20"
              placeholder="Product description..."
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Price *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                className={`bg-white/5 border ${errors.price ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
                placeholder="45.00"
              />
              {errors.price && <span className="text-xs text-red-400 font-medium">{errors.price}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Stock *</label>
              <input
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                className={`bg-white/5 border ${errors.stock ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
                placeholder="1000"
              />
              {errors.stock && <span className="text-xs text-red-400 font-medium">{errors.stock}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Unit</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({...formData, unit: e.target.value})}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors"
              >
                <option value="unit" className="text-black">Per Unit</option>
                <option value="kg" className="text-black">Per Kg</option>
                <option value="m" className="text-black">Per Meter</option>
                <option value="box" className="text-black">Per Box</option>
                <option value="lot" className="text-black">Per Lot</option>
              </select>
            </div>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving || uploading}
          className="w-full py-4 rounded-xl bg-brand-mint text-white font-extrabold flex items-center justify-center gap-2 hover:bg-brand-mint/90 transition-all shadow-lg active:scale-[0.98] disabled:opacity-60"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save size={20} />
              <span>{product ? 'Update Product' : 'Add Product'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ── Filter Dropdown ─────────────────────────────────────────────
const FilterDropdown = ({ isOpen, onClose, categories, categoryFilter, setCategoryFilter, statusFilter, setStatusFilter, sortBy, setSortBy }) => {
  if (!isOpen) return null;
  return (
    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-5 z-50 flex flex-col gap-4" onClick={e => e.stopPropagation()}>
      <div className="flex justify-between items-center">
        <h4 className="font-bold text-slate-800 text-sm">Filters & Sort</h4>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Category</label>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:border-brand-mint">
          <option value="">All Categories</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status</label>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:border-brand-mint">
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sort By</label>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:border-brand-mint">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="name_asc">Name: A → Z</option>
        </select>
      </div>

      <button
        onClick={() => { setCategoryFilter(''); setStatusFilter(''); setSortBy('newest'); }}
        className="text-xs text-brand-mint font-bold hover:underline self-end mt-1"
      >
        Clear All Filters
      </button>
    </div>
  );
};

// ── Main Component ──────────────────────────────────────────────
const ProductCatalog = () => {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [categoryFilter, statusFilter, sortBy]);

  const { products, totalCount, loading, categories, totalPages, createProduct, updateProduct, deleteProduct, uploadProductImage } =
    useProducts({ sellerOnly: true, searchQuery, categoryFilter, statusFilter, sortBy, page, pageSize });

  const handleAdd = () => { setCurrentProduct(null); setIsModalOpen(true); };
  const handleEdit = (product) => { setCurrentProduct(product); setIsModalOpen(true); };

  const handleSave = async (productData) => {
    setSaving(true);
    if (currentProduct) {
      const { error } = await updateProduct(currentProduct.id, productData);
      if (error) { toast.error(`Failed to update: ${error}`); }
      else { toast.success('Product updated successfully!'); }
    } else {
      const { error } = await createProduct(productData);
      if (error) { toast.error(`Failed to add: ${error}`); }
      else { toast.success('Product added successfully!'); }
    }
    setSaving(false);
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await deleteProduct(deleteTarget);
    if (error) { toast.error(`Failed to delete: ${error}`); }
    else { toast.success('Product deleted successfully'); }
    setDeleteTarget(null);
  };

  const handleTogglePause = async (product) => {
    const newStatus = product.status === 'paused' ? 'active' : 'paused';
    const { error } = await updateProduct(product.id, { status: newStatus });
    if (error) { toast.error(`Failed to update status: ${error}`); }
    else { toast.success(`Product ${newStatus === 'paused' ? 'paused' : 'activated'}`); }
  };

  const handleExport = () => {
    exportToCSV(products, [
      { key: 'name', label: 'Product Name' },
      { key: 'category', label: 'Category' },
      { key: 'price', label: 'Price' },
      { key: 'stock', label: 'Stock' },
      { key: 'unit', label: 'Unit' },
      { key: 'status', label: 'Status' },
    ], 'products');
    toast.info('Products exported as CSV');
  };

  const activeFilters = [categoryFilter, statusFilter, sortBy !== 'newest' ? sortBy : ''].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Product Catalog</h1>
          <p className="text-slate-500 font-medium">
            {loading ? 'Loading...' : `${totalCount} product${totalCount !== 1 ? 's' : ''} in your inventory`}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-mint text-white font-bold shadow-md hover:bg-brand-mint/90 transition-all hover:-translate-y-0.5"
          >
            <Plus size={18} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm flex flex-col gap-4">
        {/* Table Controls */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-2">
          <div className="flex items-center px-4 py-2 border border-slate-200 rounded-lg focus-within:border-brand-mint focus-within:ring-2 ring-brand-mint/20 transition-all bg-white/50 w-full sm:w-80">
            <Search size={16} className="text-slate-400 mr-2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-700"
            />
            {searchInput && (
              <button onClick={() => setSearchInput('')} className="text-slate-400 hover:text-slate-600 ml-1">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg bg-white/50 text-slate-600 hover:bg-white font-medium text-sm transition-all shadow-sm ${
                activeFilters > 0 ? 'border-brand-mint text-brand-mint' : 'border-slate-200'
              }`}
            >
              <Filter size={16} />
              <span>Filters</span>
              {activeFilters > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-brand-mint text-white text-[10px] font-bold">{activeFilters}</span>
              )}
            </button>
            <FilterDropdown
              isOpen={filterOpen}
              onClose={() => setFilterOpen(false)}
              categories={categories}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              sortBy={sortBy}
              setSortBy={setSortBy}
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white/40">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-100 uppercase text-[10px] sm:text-xs font-bold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon="products"
                      title={searchQuery || categoryFilter || statusFilter ? 'No products match your filters' : 'No products yet'}
                      description={searchQuery || categoryFilter || statusFilter ? 'Try adjusting your search or filters' : 'Add your first product to start selling on the marketplace'}
                      actionLabel={!searchQuery && !categoryFilter && !statusFilter ? 'Add First Product' : null}
                      onAction={handleAdd}
                    />
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const displayStatus = product.status === 'paused' ? 'Paused' : getProductStatus(product.stock);
                  return (
                    <tr key={product.id} className="hover:bg-white/60 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <Image size={16} className="text-slate-400" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block">{product.name}</span>
                            {product.description && <span className="text-xs text-slate-400 line-clamp-1">{product.description}</span>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{product.category}</td>
                      <td className="px-6 py-4 text-slate-600 font-semibold">{formatCurrency(product.price)}/{product.unit || 'unit'}</td>
                      <td className="px-6 py-4">
                        <span className={`font-bold ${product.stock <= 0 ? 'text-red-500' : product.stock <= 50 ? 'text-orange-500' : 'text-slate-600'}`}>
                          {product.stock.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusBadge(displayStatus)}`}>
                          {displayStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right relative">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(product)} className="p-1.5 text-slate-400 hover:text-brand-mint bg-white shadow-sm rounded-md border border-slate-100 transition-colors" title="Edit">
                            <FileEdit size={14} />
                          </button>
                          <button onClick={() => handleTogglePause(product)} className="p-1.5 text-slate-400 hover:text-orange-500 bg-white shadow-sm rounded-md border border-slate-100 transition-colors" title={product.status === 'paused' ? 'Activate' : 'Pause'}>
                            {product.status === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                          </button>
                          <button onClick={() => setDeleteTarget(product.id)} className="p-1.5 text-slate-400 hover:text-red-500 bg-white shadow-sm rounded-md border border-slate-100 transition-colors" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500 font-medium">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                    page === i + 1 ? 'bg-brand-mint text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Product Modal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        product={currentProduct}
        onUploadImage={uploadProductImage}
        saving={saving}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product?"
        message="This product will be permanently removed from your catalog. This action cannot be undone."
        confirmLabel="Delete Product"
        variant="danger"
      />
    </div>
  );
};

export default ProductCatalog;
