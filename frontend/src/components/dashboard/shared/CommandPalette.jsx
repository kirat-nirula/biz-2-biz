import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Package,
  Building2,
  FileText,
  ShoppingCart,
  MessageSquare,
  LayoutDashboard,
  ClipboardList,
  Star,
  Settings,
  ArrowRight,
  Repeat,
  Users,
  X,
} from 'lucide-react';
import { api } from '../../../lib/api';
import { useAuth } from '../../../contexts/AuthContext';
import { formatCurrency } from '../../../utils/exportCSV';

const CommandPaletteContent = ({ onClose }) => {
  const navigate = useNavigate();
  const { profile, isDemoMode, devLogin } = useAuth();
  const role = profile?.role === 'seller' ? 'seller' : 'buyer';
  const isSeller = role === 'seller';

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [liveData, setLiveData] = useState({ products: [], suppliers: [], orders: [], rfqs: [] });
  const [loading, setLoading] = useState(true);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let active = true;
    async function fetchLiveIndex() {
      try {
        const requests = [
          api.get(isSeller ? '/products?sellerOnly=true' : '/products').catch(() => ({ data: [] })),
          api.get('/orders').catch(() => ({ data: [] })),
          api.get('/rfqs').catch(() => ({ data: [] })),
          isSeller ? Promise.resolve({ data: [] }) : api.get('/profile/suppliers').catch(() => ({ data: [] })),
        ];
        const [prodRes, ordRes, rfqRes, supRes] = await Promise.all(requests);
        if (!active) return;
        setLiveData({
          products: prodRes.data || [],
          orders: ordRes.data || [],
          rfqs: rfqRes.data || [],
          suppliers: supRes.data || [],
        });
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchLiveIndex();

    return () => {
      active = false;
      document.body.style.overflow = prevOverflow;
    };
  }, [isSeller]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const navPages = isSeller
      ? [
          { id: 'nav_overview', group: 'Pages', label: 'Seller Overview', sub: 'Revenue, inquiries & inventory alerts', icon: LayoutDashboard, to: '/dashboard/seller' },
          { id: 'nav_products', group: 'Pages', label: 'Product Catalog', sub: 'Manage SKUs, stock levels & pricing', icon: Package, to: '/dashboard/seller/products' },
          { id: 'nav_inquiries', group: 'Pages', label: 'Buyer Inquiries', sub: 'Review RFQs & submit quotes', icon: ClipboardList, to: '/dashboard/seller/inquiries' },
          { id: 'nav_orders', group: 'Pages', label: 'Fulfillment Orders', sub: 'Update shipping status & GST invoices', icon: ShoppingCart, to: '/dashboard/seller/orders' },
          { id: 'nav_customers', group: 'Pages', label: 'Customers', sub: 'Buyers aggregated from your orders', icon: Users, to: '/dashboard/seller/customers' },
          { id: 'nav_messages', group: 'Pages', label: 'Messages', sub: 'Direct buyer conversations', icon: MessageSquare, to: '/dashboard/seller/messages' },
          { id: 'nav_settings', group: 'Pages', label: 'Settings', sub: 'Company profile, GSTIN & security', icon: Settings, to: '/dashboard/settings' },
        ]
      : [
          { id: 'nav_overview', group: 'Pages', label: 'Buyer Overview', sub: 'Spend analytics, quotes & purchase orders', icon: LayoutDashboard, to: '/dashboard/buyer' },
          { id: 'nav_suppliers', group: 'Pages', label: 'Marketplace', sub: 'Browse registered suppliers & catalogs', icon: Building2, to: '/dashboard/buyer/suppliers' },
          { id: 'nav_rfqs', group: 'Pages', label: 'Quotes & RFQs', sub: 'Track requests and accept supplier bids', icon: FileText, to: '/dashboard/buyer/rfqs' },
          { id: 'nav_orders', group: 'Pages', label: 'Purchase Orders', sub: 'Track deliveries & download GST invoices', icon: ShoppingCart, to: '/dashboard/buyer/orders' },
          { id: 'nav_wishlist', group: 'Pages', label: 'Saved Wishlist', sub: 'Shortlisted SKUs ready to quote', icon: Star, to: '/dashboard/buyer/wishlist' },
          { id: 'nav_messages', group: 'Pages', label: 'Messages', sub: 'Direct negotiations with suppliers', icon: MessageSquare, to: '/dashboard/buyer/messages' },
          { id: 'nav_settings', group: 'Pages', label: 'Settings', sub: 'Company profile, GSTIN & security', icon: Settings, to: '/dashboard/settings' },
        ];

    const demoActions = isDemoMode
      ? [
          {
            id: 'act_switch_demo',
            group: 'Sandbox',
            label: `Switch to ${isSeller ? 'Buyer' : 'Seller'} Sandbox`,
            sub: `Preview the ${isSeller ? 'Buyer' : 'Seller'} demo account`,
            icon: Repeat,
            action: async () => {
              const nextRole = isSeller ? 'buyer' : 'seller';
              await devLogin(nextRole);
              navigate(`/dashboard/${nextRole}`);
            },
          },
        ]
      : [];

    const products = liveData.products.map((p) => ({
      id: `prod_${p.id}`,
      group: 'Products',
      label: p.name,
      sub: `${p.category} · ${formatCurrency(p.price)} / ${p.unit || 'unit'}`,
      icon: Package,
      to: isSeller ? '/dashboard/seller/products' : '/dashboard/buyer/suppliers',
    }));

    const suppliers = liveData.suppliers.map((s) => ({
      id: `sup_${s.id}`,
      group: 'Suppliers',
      label: s.company_name,
      sub: `${s.location || 'Location not set'}${s.verified ? ' · GST Verified' : ''}`,
      icon: Building2,
      to: '/dashboard/buyer/suppliers',
    }));

    const orders = liveData.orders.map((o) => ({
      id: `ord_${o.id}`,
      group: 'Orders',
      label: `${o.order_code || o.id.slice(-6)} · ${o.product_name}`,
      sub: `${String(o.status || '').toUpperCase()} · ${formatCurrency(o.total_price)}`,
      icon: ShoppingCart,
      to: isSeller ? '/dashboard/seller/orders' : '/dashboard/buyer/orders',
    }));

    const rfqs = liveData.rfqs.map((r) => ({
      id: `rfq_${r.id}`,
      group: 'RFQs',
      label: `${r.product_name} (${r.quantity} ${r.unit || 'units'})`,
      sub: `${String(r.status || '').toUpperCase()}${r.quoted_price ? ` · Quoted ${formatCurrency(r.quoted_price)}` : ''}`,
      icon: FileText,
      to: isSeller ? '/dashboard/seller/inquiries' : '/dashboard/buyer/rfqs',
    }));

    const combined = [...demoActions, ...navPages, ...products, ...suppliers, ...orders, ...rfqs];
    if (!q) {
      return [...demoActions, ...navPages, ...orders.slice(0, 2), ...rfqs.slice(0, 2)];
    }

    return combined
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.sub.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query, isSeller, isDemoMode, devLogin, navigate, liveData]);

  const handleSelect = (item) => {
    if (!item) return;
    if (item.action) item.action();
    else if (item.to) navigate(item.to);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      handleSelect(items[activeIndex]);
    }
  };

  // Instant appearance (no animation) for keyboard-initiated command palette
  return createPortal(
    <div
      className="fixed inset-0 z-[200] bg-brand-navy/50 backdrop-blur-[2px] flex items-start justify-center pt-[10vh] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="bg-white w-full max-w-xl rounded-2xl shadow-[var(--shadow-modal)] border border-brand-dark/12 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-brand-dark/8">
          <Search size={18} className="text-brand-mint-dark shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to pages, products, orders, or RFQs..."
            className="flex-1 bg-transparent outline-none text-sm font-medium text-brand-dark placeholder:text-brand-dark/40"
          />
          {loading && (
            <span className="font-mono text-[10px] text-brand-dark/45 uppercase">Syncing</span>
          )}
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brand-dark/45 bg-surface-subtle border border-brand-dark/12 rounded-md">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="size-8 rounded-lg flex items-center justify-center text-brand-dark/45 hover:bg-surface-subtle hover:text-brand-dark"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55dvh] overflow-y-auto ledger-scroll p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-brand-dark/70">
                No results for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-brand-dark/45 mt-1">
                Try a page name or keyword from your active records.
              </p>
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                    isActive ? 'bg-brand-sage-soft text-brand-dark' : 'text-brand-dark/80 hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-brand-mint text-white'
                          : 'bg-surface-subtle border border-brand-dark/8 text-brand-dark/55'
                      }`}
                    >
                      <Icon size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold truncate">{item.label}</p>
                      <p className="text-[11px] text-brand-dark/55 truncate">{item.sub}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border border-brand-dark/10 text-brand-dark/55">
                      {item.group}
                    </span>
                    {isActive && <ArrowRight size={14} className="text-brand-mint-dark" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-surface-subtle border-t border-brand-dark/8 flex items-center justify-between font-mono text-[10.5px] text-brand-dark/50">
          <span>↑↓ Navigate · ↵ Open</span>
          <span>Ctrl + K</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

const CommandPalette = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return <CommandPaletteContent onClose={onClose} />;
};

export default CommandPalette;
