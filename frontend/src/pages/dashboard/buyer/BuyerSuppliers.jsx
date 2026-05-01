import React, { useState, useEffect } from 'react';
import { Search, MapPin, ShieldCheck, Star, MessageSquare, ExternalLink, ChevronRight, Filter, X } from 'lucide-react';
import { useProfile } from '../../../hooks/useProfile';
import { useToast } from '../../../contexts/ToastContext';
import { CardSkeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';

const SupplierCard = ({ supplier }) => {
  return (
    <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm hover:shadow-md transition-all group flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-500 font-bold text-2xl border border-white shadow-inner">
            {supplier.avatar_url ? (
              <img src={supplier.avatar_url} alt={supplier.company_name} className="w-full h-full object-cover rounded-2xl" />
            ) : supplier.company_name?.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-800 text-lg leading-tight">{supplier.company_name}</h3>
              {supplier.verified && <ShieldCheck size={18} className="text-brand-mint" fill="currentColor" fillOpacity={0.1} />}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mt-1">
              <MapPin size={12} /> {supplier.location || 'India'}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-1 text-amber-500 font-black text-sm">
            <Star size={14} fill="currentColor" /> 4.8
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">128 Reviews</span>
        </div>
      </div>

      <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
        {supplier.bio || 'Leading manufacturer and supplier specializing in high-quality industrial components and raw materials for the global market.'}
      </p>

      <div className="flex flex-wrap gap-2 mt-1">
        {['Industrial', 'B2B', 'Verified'].map(tag => (
          <span key={tag} className="px-2 py-1 rounded-md bg-slate-50 border border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-100 flex gap-3">
        <button className="flex-1 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-100 lg:hover:border-brand-mint lg:hover:text-brand-mint transition-all flex items-center justify-center gap-2">
          <MessageSquare size={14} /> Message
        </button>
        <button className="flex-1 py-2.5 bg-brand-mint text-white rounded-xl text-xs font-bold shadow-md hover:bg-brand-mint/90 transition-all flex items-center justify-center gap-2">
          View Profile <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

const BuyerSuppliers = () => {
  const toast = useToast();
  const { fetchSellerProfiles } = useProfile();
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const loadSuppliers = async (query = '') => {
    setLoading(true);
    const { data, error } = await fetchSellerProfiles(query);
    if (error) toast.error('Failed to load suppliers');
    else setSuppliers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => loadSuppliers(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="flex flex-col gap-8 w-full h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Verified Suppliers</h1>
          <p className="text-slate-500 font-medium">Discover and connect with trusted manufacturing partners</p>
        </div>
      </div>

      {/* Directory Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 flex items-center px-4 py-3 border border-slate-200 rounded-2xl focus-within:border-brand-mint focus-within:ring-2 ring-brand-mint/20 transition-all bg-white/80 shadow-sm">
          <Search size={20} className="text-slate-400 mr-3" />
          <input 
            type="text" 
            placeholder="Search by company name, category, or location..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-sm font-medium text-slate-700"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          )}
        </div>
        <button 
          onClick={() => setFilterOpen(!filterOpen)}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl border font-bold text-sm transition-all shadow-sm ${
            filterOpen ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 lg:hover:bg-slate-50'
          }`}
        >
          <Filter size={18} /> Filters
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <CardSkeleton /> <CardSkeleton /> <CardSkeleton />
        </div>
      ) : suppliers.length === 0 ? (
        <EmptyState 
          icon="customers" 
          title="No suppliers found" 
          description={searchQuery ? "Try a different search term or category" : "The supplier directory is currently empty."} 
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {suppliers.map(supplier => (
            <SupplierCard key={supplier.id} supplier={supplier} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BuyerSuppliers;
