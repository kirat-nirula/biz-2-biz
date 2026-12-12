import React, { useState, useEffect, useCallback } from 'react';
import { X, Send, Search as SearchIcon, Building2, FileText, ShieldCheck } from 'lucide-react';
import { useProfile } from '../../../hooks/useProfile';
import Modal from '../../ui/Modal';

const CreateRFQFormContent = ({ isOpen, onClose, onSubmit, initialSellerId = '', initialProduct = null }) => {
  const { fetchSellerProfiles } = useProfile();
  const [formData, setFormData] = useState(() => ({
    product_name: initialProduct?.name || '',
    quantity: initialProduct ? String(initialProduct.moq || 10) : '',
    unit: initialProduct?.unit || 'units',
    target_price: initialProduct?.price ? String(initialProduct.price) : '',
    description: initialProduct
      ? `Requesting bulk quote for ${initialProduct.name} (${initialProduct.category || 'Industrial'}). Please share pricing and lead time.`
      : '',
    seller_id: initialSellerId || '',
  }));
  const [sellers, setSellers] = useState([]);
  const [sellerSearch, setSellerSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingSellers, setLoadingSellers] = useState(false);

  const loadSellers = useCallback(
    async (query = '') => {
      setLoadingSellers(true);
      const { data } = await fetchSellerProfiles(query);
      setSellers(data || []);
      setLoadingSellers(false);
    },
    [fetchSellerProfiles]
  );

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => loadSellers(sellerSearch), 250);
    return () => clearTimeout(timer);
  }, [sellerSearch, isOpen, loadSellers]);

  const validate = () => {
    const errs = {};
    if (!formData.product_name.trim() || formData.product_name.trim().length < 2) {
      errs.product_name = 'Enter a product or material name (min 2 characters).';
    }
    if (!formData.quantity || isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      errs.quantity = 'Enter a valid quantity greater than 0.';
    }
    if (formData.target_price !== '' && (isNaN(Number(formData.target_price)) || Number(formData.target_price) < 0)) {
      errs.target_price = 'Target price must be 0 or greater.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = {
      product_name: formData.product_name.trim(),
      quantity: Number(formData.quantity),
      unit: formData.unit || 'units',
      target_price: formData.target_price !== '' ? Number(formData.target_price) : null,
      description: formData.description.trim(),
      seller_id: formData.seller_id || null,
    };
    const res = await onSubmit?.(payload);
    setSaving(false);
    if (!res?.error) {
      onClose?.();
    }
  };

  const selectedSeller = sellers.find((s) => s.id === formData.seller_id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<FileText size={19} />}
      title="Issue Request for Quote"
      subtitle="Specify item quantities and requirements to receive competitive supplier bids."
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
            form="create-rfq-form"
            disabled={saving}
            className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white text-xs font-semibold shadow-xs disabled:opacity-60"
          >
            {saving ? (
              <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send size={14} />
            )}
            <span>{saving ? 'Submitting...' : 'Submit RFQ'}</span>
          </button>
        </>
      }
    >
      <form id="create-rfq-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Optional Supplier Picker */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-brand-dark/75">
            Target Supplier <span className="text-brand-dark/45 font-normal">(optional — leave open to broadcast)</span>
          </label>
          {selectedSeller ? (
            <div className="flex items-center justify-between bg-brand-sage-soft/60 border border-brand-mint/30 rounded-xl px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="size-8 rounded-lg bg-brand-navy text-brand-mint-bright flex items-center justify-center font-display font-bold text-xs shrink-0">
                  {selectedSeller.company_name?.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-brand-dark truncate">{selectedSeller.company_name}</p>
                  <p className="text-[11px] text-brand-dark/55 truncate">{selectedSeller.location || 'Registered supplier'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, seller_id: '' }))}
                aria-label="Clear selected supplier"
                className="p-1.5 rounded-lg text-brand-dark/50 hover:text-brand-dark hover:bg-white/70"
              >
                <X size={15} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center bg-surface-subtle border border-brand-dark/12 rounded-xl px-3.5 py-2 focus-within:bg-white focus-within:border-brand-mint focus-within:ring-3 focus-within:ring-brand-mint/15 transition-colors">
                <SearchIcon size={14} className="text-brand-dark/40 mr-2 shrink-0" />
                <input
                  type="text"
                  value={sellerSearch}
                  onChange={(e) => setSellerSearch(e.target.value)}
                  placeholder="Search registered suppliers..."
                  className="w-full bg-transparent outline-none text-sm text-brand-dark placeholder:text-brand-dark/40"
                />
              </div>
              <div className="max-h-32 overflow-y-auto ledger-scroll rounded-xl border border-brand-dark/8 bg-surface-subtle/60 p-1 flex flex-col gap-0.5">
                {loadingSellers ? (
                  <p className="text-xs text-brand-dark/50 px-3 py-2">Loading suppliers...</p>
                ) : sellers.length === 0 ? (
                  <p className="text-xs text-brand-dark/50 px-3 py-2">
                    No suppliers matched — submit to broadcast openly.
                  </p>
                ) : (
                  sellers.map((seller) => (
                    <button
                      type="button"
                      key={seller.id}
                      onClick={() => setFormData((prev) => ({ ...prev, seller_id: seller.id }))}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg hover:bg-white text-left transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Building2 size={14} className="text-brand-dark/45 shrink-0" />
                        <span className="text-xs font-semibold text-brand-dark truncate">
                          {seller.company_name}
                        </span>
                      </span>
                      {seller.verified && (
                        <span className="inline-flex items-center gap-1 font-mono text-[9.5px] font-semibold text-brand-mint-dark bg-brand-sage-soft px-1.5 py-0.5 rounded shrink-0">
                          <ShieldCheck size={11} /> GST
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Product Name */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rfq-product-name" className="text-xs font-semibold text-brand-dark/75">
            Product / Item Name <span className="text-red-500">*</span>
          </label>
          <input
            id="rfq-product-name"
            type="text"
            value={formData.product_name}
            onChange={(e) => setFormData((prev) => ({ ...prev, product_name: e.target.value }))}
            aria-invalid={Boolean(errors.product_name)}
            className={`ledger-input ${errors.product_name ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15' : ''}`}
            placeholder="e.g. Grade A Seamless Steel Pipes"
          />
          {errors.product_name && <p className="text-xs text-red-600 font-medium">{errors.product_name}</p>}
        </div>

        {/* Quantity + Unit + Target Price */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rfq-quantity" className="text-xs font-semibold text-brand-dark/75">
              Quantity <span className="text-red-500">*</span>
            </label>
            <input
              id="rfq-quantity"
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData((prev) => ({ ...prev, quantity: e.target.value }))}
              aria-invalid={Boolean(errors.quantity)}
              className={`ledger-input font-mono tabular-nums ${errors.quantity ? 'border-red-400 focus:border-red-500' : ''}`}
              placeholder="100"
            />
            {errors.quantity && <p className="text-xs text-red-600 font-medium">{errors.quantity}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rfq-unit" className="text-xs font-semibold text-brand-dark/75">
              Unit
            </label>
            <select
              id="rfq-unit"
              value={formData.unit}
              onChange={(e) => setFormData((prev) => ({ ...prev, unit: e.target.value }))}
              className="ledger-input"
            >
              <option value="units">Units</option>
              <option value="kg">Kg</option>
              <option value="m">Meters</option>
              <option value="box">Boxes</option>
              <option value="lot">Lots</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rfq-target-price" className="text-xs font-semibold text-brand-dark/75">
              Target ₹/unit
            </label>
            <input
              id="rfq-target-price"
              type="number"
              min="0"
              step="0.01"
              value={formData.target_price}
              onChange={(e) => setFormData((prev) => ({ ...prev, target_price: e.target.value }))}
              className="ledger-input font-mono tabular-nums"
              placeholder="Optional"
            />
            {errors.target_price && <p className="text-xs text-red-600 font-medium">{errors.target_price}</p>}
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rfq-description" className="text-xs font-semibold text-brand-dark/75">
            Specifications &amp; Delivery Notes
          </label>
          <textarea
            id="rfq-description"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            rows={3}
            className="ledger-input resize-none"
            placeholder="Include technical specs, compliance certificates needed, or delivery location..."
          />
        </div>
      </form>
    </Modal>
  );
};

const CreateRFQModal = (props) => {
  if (!props.isOpen) return null;
  return (
    <CreateRFQFormContent
      key={`${props.initialSellerId || 'any'}-${props.initialProduct?.id || 'custom'}`}
      {...props}
    />
  );
};

export default CreateRFQModal;
