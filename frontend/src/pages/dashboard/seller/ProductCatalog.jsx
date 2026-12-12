import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Filter,
  FileEdit,
  Trash2,
  Pause,
  Play,
  X,
  Save,
  Upload,
  Image,
  ChevronLeft,
  ChevronRight,
  Download,
  PackagePlus,
  LayoutGrid,
  List,
  Package,
} from 'lucide-react';
import { useProducts, getProductStatus } from '../../../hooks/useProducts';
import { useToast } from '../../../contexts/ToastContext';
import Modal from '../../../components/ui/Modal';
import StatusBadge from '../../../components/ui/StatusBadge';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';
import { TableRowSkeleton } from '../../../components/ui/Skeleton';
import { formatCurrency, exportToCSV } from '../../../utils/exportCSV';

// ── Product Modal (Add/Edit) ────────────────────────────────────
const ProductModal = ({ isOpen, onClose, onSave, product, onUploadImage, saving }) => {
  const [formData, setFormData] = useState(() =>
    product
      ? {
          name: product.name || '',
          category: product.category || '',
          stock: product.stock ?? '',
          price: product.price ?? '',
          unit: product.unit || 'unit',
          description: product.description || '',
          image_url: product.image_url || '',
        }
      : { name: '', category: '', stock: '', price: '', unit: 'unit', description: '', image_url: '' }
  );
  const [imagePreview, setImagePreview] = useState(() => product?.image_url || null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) errs.name = 'Enter a product name (min 2 chars).';
    if (!formData.category.trim() || formData.category.trim().length < 2) errs.category = 'Enter a category.';
    if (formData.price === '' || isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      errs.price = 'Enter a valid price.';
    }
    if (formData.stock === '' || isNaN(Number(formData.stock)) || Number(formData.stock) < 0) {
      errs.stock = 'Enter valid stock quantity.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Only PNG, JPEG, or WebP images are allowed.' }));
      return;
    }
    if (file.size > 512 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image must be under 512KB.' }));
      return;
    }
    setErrors((prev) => ({ ...prev, image: undefined }));
    setUploading(true);
    setImagePreview(URL.createObjectURL(file));
    const { url, error } = await onUploadImage(file);
    setUploading(false);
    if (error) {
      setErrors((prev) => ({ ...prev, image: error }));
    } else {
      setFormData((prev) => ({ ...prev, image_url: url }));
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!validate()) return;
    onSave({
      ...formData,
      name: formData.name.trim(),
      category: formData.category.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      stock: Number(formData.stock),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<Package size={19} />}
      title={product ? 'Edit Product SKU' : 'Add New Product SKU'}
      subtitle={product ? 'Update pricing, stock availability, or specifications.' : 'Publish a product to your industrial catalog.'}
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
            form="product-catalog-form"
            disabled={saving || uploading}
            className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs disabled:opacity-60"
          >
            {saving ? (
              <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span>{saving ? 'Saving...' : product ? 'Update Product' : 'Add Product'}</span>
          </button>
        </>
      }
    >
      <form id="product-catalog-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Image Upload Zone */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-brand-dark/75">Product Image</label>
            {imagePreview && (
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setFormData((prev) => ({ ...prev, image_url: '' }));
                }}
                className="text-[11px] font-semibold text-red-600 hover:underline"
              >
                Remove
              </button>
            )}
          </div>
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className="w-full h-36 rounded-xl border-2 border-dashed border-brand-dark/15 hover:border-brand-mint/60 transition-colors flex items-center justify-center cursor-pointer overflow-hidden relative bg-surface-subtle"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="Product preview" className="size-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-brand-dark/45">
                <Upload size={22} />
                <span className="text-xs font-semibold">Click to upload PNG/JPEG/WebP (max 512KB)</span>
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-brand-navy/50 flex items-center justify-center">
                <div className="size-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="hidden" />
          {errors.image && <p className="text-xs text-red-600 font-medium">{errors.image}</p>}
        </div>

        {/* Name & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prod-name" className="text-xs font-semibold text-brand-dark/75">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              aria-invalid={Boolean(errors.name)}
              className={`ledger-input ${errors.name ? 'border-red-400 focus:border-red-500' : ''}`}
              placeholder="e.g. Industrial Steel Pipes"
            />
            {errors.name && <p className="text-xs text-red-600 font-medium">{errors.name}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="prod-category" className="text-xs font-semibold text-brand-dark/75">
              Category <span className="text-red-500">*</span>
            </label>
            <input
              id="prod-category"
              type="text"
              value={formData.category}
              onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
              aria-invalid={Boolean(errors.category)}
              className={`ledger-input ${errors.category ? 'border-red-400 focus:border-red-500' : ''}`}
              placeholder="e.g. Metals, Electrical"
            />
            {errors.category && <p className="text-xs text-red-600 font-medium">{errors.category}</p>}
          </div>
        </div>

        {/* Price, Stock, Unit */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prod-price" className="text-xs font-semibold text-brand-dark/75">
              Unit Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              id="prod-price"
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
              aria-invalid={Boolean(errors.price)}
              className={`ledger-input font-mono tabular-nums ${errors.price ? 'border-red-400 focus:border-red-500' : ''}`}
              placeholder="4500"
            />
            {errors.price && <p className="text-xs text-red-600 font-medium">{errors.price}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="prod-stock" className="text-xs font-semibold text-brand-dark/75">
              Stock <span className="text-red-500">*</span>
            </label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              value={formData.stock}
              onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
              aria-invalid={Boolean(errors.stock)}
              className={`ledger-input font-mono tabular-nums ${errors.stock ? 'border-red-400 focus:border-red-500' : ''}`}
              placeholder="250"
            />
            {errors.stock && <p className="text-xs text-red-600 font-medium">{errors.stock}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="prod-unit" className="text-xs font-semibold text-brand-dark/75">
              Unit
            </label>
            <select
              id="prod-unit"
              value={formData.unit}
              onChange={(e) => setFormData((prev) => ({ ...prev, unit: e.target.value }))}
              className="ledger-input"
            >
              <option value="unit">Per Unit</option>
              <option value="kg">Per Kg</option>
              <option value="m">Per Meter</option>
              <option value="box">Per Box</option>
              <option value="lot">Per Lot</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="prod-desc" className="text-xs font-semibold text-brand-dark/75">
            Description &amp; Specifications
          </label>
          <textarea
            id="prod-desc"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            rows={3}
            className="ledger-input resize-none"
            placeholder="Material grade, dimensions, compliance standards..."
          />
        </div>
      </form>
    </Modal>
  );
};

// ── Filter Popover ──────────────────────────────────────────────
const FilterPopover = ({
  isOpen,
  onClose,
  categories,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
}) => {
  if (!isOpen) return null;
  return (
    <div
      className="popover-surface absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-brand-dark/12 p-4 z-[80] flex flex-col gap-3.5"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex justify-between items-center pb-2 border-b border-brand-dark/8">
        <h4 className="font-display font-bold text-brand-dark text-sm">Filter &amp; Sort</h4>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="size-7 rounded-lg flex items-center justify-center text-brand-dark/45 hover:text-brand-dark hover:bg-surface-subtle"
        >
          <X size={15} />
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold text-brand-dark/60">Category</label>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="ledger-input py-2 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold text-brand-dark/60">Inventory Status</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="ledger-input py-2 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
          <option value="Paused">Paused</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold text-brand-dark/60">Sort By</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="ledger-input py-2 text-xs"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      </div>

      <button
        type="button"
        onClick={() => {
          setCategoryFilter('');
          setStatusFilter('');
          setSortBy('newest');
        }}
        className="text-xs text-brand-mint-dark font-semibold hover:underline self-end pt-1"
      >
        Reset filters
      </button>
    </div>
  );
};

// ── Main Component ──────────────────────────────────────────────
const ProductCatalog = () => {
  const toast = useToast();
  const filterWrapRef = useRef(null);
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
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (filterWrapRef.current && !filterWrapRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleCategoryFilterChange = (val) => {
    setCategoryFilter(val);
    setPage(1);
  };
  const handleStatusFilterChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };
  const handleSortByChange = (val) => {
    setSortBy(val);
    setPage(1);
  };

  const {
    products,
    totalCount,
    loading,
    categories,
    totalPages,
    createProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
  } = useProducts({ sellerOnly: true, searchQuery, categoryFilter, statusFilter, sortBy, page, pageSize });

  const paginatedProducts = products.slice((page - 1) * pageSize, page * pageSize);

  const handleQuickRestock = async (product, delta = 50) => {
    const nextStock = Number(product.stock || 0) + delta;
    const { error } = await updateProduct(product.id, { stock: nextStock });
    if (error) toast.error(`Failed to restock: ${error}`);
    else toast.success(`Restocked ${product.name} to ${nextStock} ${product.unit || 'units'}.`);
  };

  const handleAdd = () => {
    setCurrentProduct(null);
    setIsModalOpen(true);
  };
  const handleEdit = (product) => {
    setCurrentProduct(product);
    setIsModalOpen(true);
  };

  const handleSave = async (productData) => {
    setSaving(true);
    if (currentProduct) {
      const { error } = await updateProduct(currentProduct.id, productData);
      if (error) toast.error(`Failed to update: ${error}`);
      else toast.success('Product updated.');
    } else {
      const { error } = await createProduct(productData);
      if (error) toast.error(`Failed to add: ${error}`);
      else toast.success('Product added to catalog.');
    }
    setSaving(false);
    setIsModalOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await deleteProduct(deleteTarget);
    if (error) toast.error(`Failed to delete: ${error}`);
    else toast.success('Product deleted.');
    setDeleteTarget(null);
  };

  const handleTogglePause = async (product) => {
    const newStatus = product.status === 'paused' ? 'active' : 'paused';
    const { error } = await updateProduct(product.id, { status: newStatus });
    if (error) toast.error(`Failed to update status: ${error}`);
    else toast.success(`Product ${newStatus === 'paused' ? 'paused' : 'activated'}.`);
  };

  const handleExport = () => {
    if (products.length === 0) {
      toast.info('No products available to export.');
      return;
    }
    exportToCSV(
      products,
      [
        { key: 'name', label: 'Product Name' },
        { key: 'category', label: 'Category' },
        { key: 'price', label: 'Price' },
        { key: 'stock', label: 'Stock' },
        { key: 'unit', label: 'Unit' },
        { key: 'status', label: 'Status' },
      ],
      'products'
    );
    toast.info('Catalog exported to CSV.');
  };

  const activeFilters = [categoryFilter, statusFilter, sortBy !== 'newest' ? sortBy : ''].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">Product Catalog</h1>
          <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
            {loading ? 'Loading inventory...' : `${totalCount} SKU${totalCount !== 1 ? 's' : ''} in your catalog`}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-subtle text-xs font-semibold"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="btn-tactile min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs"
          >
            <Plus size={15} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Main Catalog Container */}
      <div className="ledger-panel p-4 sm:p-5 flex flex-col gap-5">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          <div className="flex items-center px-3.5 py-2 bg-surface-subtle border border-brand-dark/12 rounded-xl focus-within:bg-white focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors w-full sm:w-80">
            <Search size={15} className="text-brand-dark/40 mr-2 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent outline-none text-sm font-medium text-brand-dark placeholder:text-brand-dark/40"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="text-brand-dark/40 hover:text-brand-dark ml-1"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-brand-dark/10 bg-surface-subtle p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-brand-dark shadow-xs'
                    : 'text-brand-dark/45 hover:text-brand-dark'
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-brand-dark shadow-xs'
                    : 'text-brand-dark/45 hover:text-brand-dark'
                }`}
              >
                <List size={15} />
              </button>
            </div>

            <div className="relative" ref={filterWrapRef}>
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                className={`btn-tactile inline-flex items-center gap-2 px-3.5 py-2 border rounded-xl text-xs font-semibold ${
                  activeFilters > 0 || filterOpen
                    ? 'border-brand-navy bg-brand-navy text-white'
                    : 'border-brand-dark/12 bg-white text-brand-dark/80 hover:bg-surface-subtle'
                }`}
              >
                <Filter size={14} />
                <span>Filters</span>
                {activeFilters > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-brand-mint text-white font-mono text-[10px]">
                    {activeFilters}
                  </span>
                )}
              </button>
              <FilterPopover
                isOpen={filterOpen}
                onClose={() => setFilterOpen(false)}
                categories={categories}
                categoryFilter={categoryFilter}
                setCategoryFilter={handleCategoryFilterChange}
                statusFilter={statusFilter}
                setStatusFilter={handleStatusFilterChange}
                sortBy={sortBy}
                setSortBy={handleSortByChange}
              />
            </div>
          </div>
        </div>

        {/* Grid or Table */}
        {viewMode === 'grid' ? (
          loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 rounded-2xl bg-brand-dark/6 animate-pulse" />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <EmptyState
              icon="products"
              title={searchQuery || categoryFilter || statusFilter ? 'No products match your filters' : 'No products in catalog yet'}
              description={
                searchQuery || categoryFilter || statusFilter
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Add your first industrial product SKU to start receiving buyer inquiries.'
              }
              actionLabel={!searchQuery && !categoryFilter && !statusFilter ? 'Add First Product' : null}
              onAction={handleAdd}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedProducts.map((product) => {
                const displayStatus = product.status === 'paused' ? 'Paused' : getProductStatus(product.stock);
                return (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-brand-dark/10 bg-white overflow-hidden card-lift flex flex-col"
                  >
                    <div className="h-40 w-full bg-surface-subtle border-b border-brand-dark/8 relative overflow-hidden flex items-center justify-center">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="size-full object-cover" />
                      ) : (
                        <Image size={28} className="text-brand-dark/25" />
                      )}
                      <div className="absolute top-3 right-3">
                        <StatusBadge status={displayStatus} />
                      </div>
                    </div>

                    <div className="p-4 flex flex-col gap-2 flex-1">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-mint-dark">
                        {product.category}
                      </span>
                      <h3 className="font-display font-bold text-brand-dark text-base leading-snug">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-xs text-brand-dark/60 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      )}

                      <div className="mt-auto pt-3 border-t border-brand-dark/8 flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-brand-dark text-sm tabular-nums">
                            {formatCurrency(product.price)}
                          </span>
                          <span className="text-[11px] text-brand-dark/50 ml-1">/{product.unit || 'unit'}</span>
                        </div>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            product.stock <= 0
                              ? 'text-red-600'
                              : product.stock <= 50
                              ? 'text-amber-700'
                              : 'text-brand-dark/70'
                          }`}
                        >
                          {Number(product.stock || 0).toLocaleString()} in stock
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            className="btn-tactile px-2.5 py-1.5 text-xs font-semibold text-brand-dark/80 hover:text-brand-mint-dark bg-surface-subtle rounded-lg border border-brand-dark/10 flex items-center gap-1"
                          >
                            <FileEdit size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTogglePause(product)}
                            title={product.status === 'paused' ? 'Activate' : 'Pause'}
                            aria-label={product.status === 'paused' ? 'Activate product' : 'Pause product'}
                            className="btn-tactile size-8 flex items-center justify-center text-brand-dark/55 hover:text-amber-700 bg-surface-subtle rounded-lg border border-brand-dark/10"
                          >
                            {product.status === 'paused' ? <Play size={13} /> : <Pause size={13} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product.id)}
                            title="Delete"
                            aria-label="Delete product"
                            className="btn-tactile size-8 flex items-center justify-center text-brand-dark/55 hover:text-red-600 bg-surface-subtle rounded-lg border border-brand-dark/10"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        {product.stock <= 50 && (
                          <button
                            type="button"
                            onClick={() => handleQuickRestock(product, 50)}
                            className="btn-tactile px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 flex items-center gap-1"
                          >
                            <PackagePlus size={12} /> +50
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="overflow-x-auto rounded-xl border border-brand-dark/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle border-b border-brand-dark/8 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-brand-dark/55">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-dark/6">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
                ) : paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        icon="products"
                        title={searchQuery || categoryFilter || statusFilter ? 'No products match your filters' : 'No products yet'}
                        description={
                          searchQuery || categoryFilter || statusFilter
                            ? 'Try adjusting your search or filters.'
                            : 'Add your first product to start selling on the marketplace.'
                        }
                        actionLabel={!searchQuery && !categoryFilter && !statusFilter ? 'Add First Product' : null}
                        onAction={handleAdd}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map((product) => {
                    const displayStatus = product.status === 'paused' ? 'Paused' : getProductStatus(product.stock);
                    return (
                      <tr key={product.id} className="hover:bg-surface-subtle/75 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="size-11 rounded-xl bg-surface-subtle border border-brand-dark/8 flex items-center justify-center overflow-hidden shrink-0">
                              {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="size-full object-cover" />
                              ) : (
                                <Image size={18} className="text-brand-dark/30" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-brand-dark block truncate max-w-xs">
                                {product.name}
                              </span>
                              {product.description && (
                                <span className="text-xs text-brand-dark/50 line-clamp-1 max-w-xs">
                                  {product.description}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-brand-dark/70">{product.category}</td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-brand-dark tabular-nums">
                          {formatCurrency(product.price)}/{product.unit || 'unit'}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold tabular-nums">
                          <span
                            className={
                              product.stock <= 0
                                ? 'text-red-600'
                                : product.stock <= 50
                                ? 'text-amber-700'
                                : 'text-brand-dark'
                            }
                          >
                            {Number(product.stock || 0).toLocaleString()}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={displayStatus} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {product.stock <= 50 && (
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(product, 50)}
                                className="btn-tactile px-2 py-1 text-[11px] font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 inline-flex items-center gap-1"
                              >
                                <PackagePlus size={12} /> +50
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEdit(product)}
                              aria-label="Edit product"
                              className="btn-tactile size-8 rounded-lg border border-brand-dark/10 bg-white text-brand-dark/60 hover:text-brand-mint-dark flex items-center justify-center"
                            >
                              <FileEdit size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePause(product)}
                              aria-label={product.status === 'paused' ? 'Activate product' : 'Pause product'}
                              className="btn-tactile size-8 rounded-lg border border-brand-dark/10 bg-white text-brand-dark/60 hover:text-amber-700 flex items-center justify-center"
                            >
                              {product.status === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product.id)}
                              aria-label="Delete product"
                              className="btn-tactile size-8 rounded-lg border border-brand-dark/10 bg-white text-brand-dark/60 hover:text-red-600 flex items-center justify-center"
                            >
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
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-brand-dark/8">
            <span className="font-mono text-xs text-brand-dark/55 tabular-nums">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Previous page"
                className="btn-tactile size-8 rounded-lg border border-brand-dark/12 text-brand-dark/65 hover:bg-surface-subtle disabled:opacity-40 flex items-center justify-center"
              >
                <ChevronLeft size={15} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`btn-tactile size-8 rounded-lg font-mono text-xs font-semibold ${
                    page === i + 1
                      ? 'bg-brand-navy text-white'
                      : 'text-brand-dark/65 hover:bg-surface-subtle'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                aria-label="Next page"
                className="btn-tactile size-8 rounded-lg border border-brand-dark/12 text-brand-dark/65 hover:bg-surface-subtle disabled:opacity-40 flex items-center justify-center"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ProductModal
        key={`${currentProduct?.id || 'new'}-${isModalOpen}`}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        product={currentProduct}
        onUploadImage={uploadProductImage}
        saving={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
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
