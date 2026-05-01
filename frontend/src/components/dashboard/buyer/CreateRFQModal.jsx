import React, { useState, useEffect } from 'react';
import { X, Send, Search as SearchIcon, Building2 } from 'lucide-react';
import { useProfile } from '../../../hooks/useProfile';

const CreateRFQModal = ({ isOpen, onClose, onSubmit }) => {
  const { fetchSellerProfiles } = useProfile();
  const [formData, setFormData] = useState({ product_name: '', quantity: '', description: '', seller_id: '' });
  const [sellers, setSellers] = useState([]);
  const [sellerSearch, setSellerSearch] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingSellers, setLoadingSellers] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormData({ product_name: '', quantity: '', description: '', seller_id: '' });
    setErrors({});
    setSellerSearch('');
    loadSellers();
  }, [isOpen]);

  const loadSellers = async (query = '') => {
    setLoadingSellers(true);
    const { data } = await fetchSellerProfiles(query);
    setSellers(data || []);
    setLoadingSellers(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => loadSellers(sellerSearch), 300);
    return () => clearTimeout(timer);
  }, [sellerSearch, isOpen]);

  const validate = () => {
    const errs = {};
    if (!formData.product_name.trim()) errs.product_name = 'Product name is required';
    if (!formData.quantity || isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) errs.quantity = 'Valid quantity required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    await onSubmit({
      ...formData,
      quantity: Number(formData.quantity),
      seller_id: formData.seller_id || null,
    });
    setSaving(false);
    onClose();
  };

  if (!isOpen) return null;

  const selectedSeller = sellers.find(s => s.id === formData.seller_id);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-card-dark w-full max-w-lg p-8 flex flex-col gap-5 shadow-2xl animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-extrabold text-white">New RFQ</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400"><X size={20} /></button>
        </div>

        <div className="flex flex-col gap-4">
          {/* Supplier Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Select Supplier (Optional)</label>
            {selectedSeller ? (
              <div className="flex items-center justify-between bg-white/5 border border-brand-mint/30 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-mint/20 flex items-center justify-center text-brand-mint font-bold text-sm">
                    {selectedSeller.company_name?.charAt(0)}
                  </div>
                  <span className="text-sm text-white font-semibold">{selectedSeller.company_name}</span>
                </div>
                <button onClick={() => setFormData({ ...formData, seller_id: '' })} className="text-slate-400 hover:text-white"><X size={16} /></button>
              </div>
            ) : (
              <>
                <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-2 focus-within:border-brand-mint transition-colors">
                  <SearchIcon size={14} className="text-slate-500 mr-2" />
                  <input
                    type="text"
                    value={sellerSearch}
                    onChange={e => setSellerSearch(e.target.value)}
                    placeholder="Search suppliers..."
                    className="w-full bg-transparent outline-none text-sm text-white placeholder:text-slate-500"
                  />
                </div>
                <div className="max-h-32 overflow-y-auto flex flex-col gap-1 mt-1">
                  {loadingSellers ? (
                    <p className="text-xs text-slate-500 px-2 py-1">Loading...</p>
                  ) : sellers.length === 0 ? (
                    <p className="text-xs text-slate-500 px-2 py-1">No suppliers found</p>
                  ) : (
                    sellers.map(seller => (
                      <button
                        key={seller.id}
                        onClick={() => setFormData({ ...formData, seller_id: seller.id })}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-left"
                      >
                        <Building2 size={14} className="text-slate-400" />
                        <span className="text-sm text-white font-medium">{seller.company_name}</span>
                        {seller.verified && <span className="text-[9px] text-brand-mint font-bold bg-brand-mint/10 px-1.5 py-0.5 rounded">VERIFIED</span>}
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Product / Item Name *</label>
            <input
              type="text"
              value={formData.product_name}
              onChange={e => setFormData({ ...formData, product_name: e.target.value })}
              className={`bg-white/5 border ${errors.product_name ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
              placeholder="e.g. Copper Wiring Bundle"
            />
            {errors.product_name && <span className="text-xs text-red-400 font-medium">{errors.product_name}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Quantity *</label>
            <input
              type="number"
              min="1"
              value={formData.quantity}
              onChange={e => setFormData({ ...formData, quantity: e.target.value })}
              className={`bg-white/5 border ${errors.quantity ? 'border-red-400' : 'border-white/10'} rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors`}
              placeholder="e.g. 500"
            />
            {errors.quantity && <span className="text-xs text-red-400 font-medium">{errors.quantity}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Description & Requirements</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-brand-mint transition-colors resize-none h-24"
              placeholder="Describe your requirements, specifications, delivery preferences..."
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full py-4 rounded-xl bg-brand-mint text-white font-extrabold flex items-center justify-center gap-2 hover:bg-brand-mint/90 transition-all shadow-lg active:scale-[0.98] disabled:opacity-60"
        >
          {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send size={20} /><span>Submit RFQ</span></>}
        </button>
      </div>
    </div>
  );
};

export default CreateRFQModal;
