import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  ShoppingBag,
  Building2,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Database,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function DemoPortal() {
  const { devLogin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [launching, setLaunching] = useState(null);
  const [error, setError] = useState('');

  const handleLaunch = async (role) => {
    setError('');
    setLaunching(role);
    const { error: err } = await devLogin(role);
    setLaunching(null);
    if (err) {
      setError(err.message || 'Could not start sandbox session');
      return;
    }
    addToast?.(`Launched ${role === 'seller' ? 'Seller' : 'Buyer'} Demo Sandbox`, 'success');
    navigate(`/dashboard/${role}`);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-8 bg-gradient-to-br from-brand-sage-soft via-brand-light to-white bg-editorial-grid">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-navy text-brand-mint-bright font-mono text-[11px] uppercase tracking-[0.14em] font-semibold">
            <FlaskConical className="w-3.5 h-3.5" />
            ISOLATED DEMO SANDBOX
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-brand-dark leading-[1.08]">
            Test both sides of BIZ 2 BIZ live.
          </h1>
          <p className="text-sm sm:text-base text-brand-dark/68">
            Explore our pre-seeded MongoDB Atlas sandbox accounts without creating a production account. Switch or exit anytime from the top sandbox bar.
          </p>
        </div>

        {error && (
          <div className="max-w-xl mx-auto mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
            {error}
          </div>
        )}

        {/* Two Dedicated Sandbox Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Buyer Sandbox Card */}
          <div className="card-lift rounded-3xl bg-white border border-brand-dark/12 p-7 sm:p-8 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(9,30,46,0.14)]">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-brand-sage-soft border border-brand-mint/25 flex items-center justify-center text-brand-mint-dark">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <span className="font-mono text-[10.5px] uppercase tracking-wider font-semibold px-3 py-1 rounded-full bg-brand-sage-soft text-brand-mint-dark">
                  EPC Procurement
                </span>
              </div>

              <h2 className="font-display font-extrabold text-2xl text-brand-dark mb-1">
                Buyer Sandbox
              </h2>
              <p className="font-mono text-xs text-brand-dark/55 mb-4">
                Arjun Constructions Pvt Ltd · GSTIN 29ABCDE1234F1Z5
              </p>

              <ul className="space-y-2.5 text-sm text-brand-dark/75 mb-8">
                {[
                  'Browse verified OEM suppliers & live inventory',
                  'Create structured RFQs & compare seller quotes',
                  'Convert quotes to Orders with GST invoices',
                  'Save bulk SKUs to Wishlist & message sellers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brand-mint shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleLaunch('buyer')}
              disabled={!!launching}
              className="btn-tactile min-h-[48px] w-full py-3.5 px-5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-2 shadow-[0_12px_26px_-8px_rgba(0,179,134,0.45)] cursor-pointer disabled:opacity-60"
            >
              {launching === 'buyer' ? 'Launching Buyer Sandbox...' : 'Launch Buyer Sandbox'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Seller Sandbox Card */}
          <div className="card-lift rounded-3xl bg-brand-navy bg-navy-grid text-white border border-white/10 p-7 sm:p-8 flex flex-col justify-between shadow-[0_24px_56px_-18px_rgba(9,30,46,0.45)]">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-brand-mint/18 border border-brand-mint/35 flex items-center justify-center text-brand-mint-bright">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="font-mono text-[10.5px] uppercase tracking-wider font-semibold px-3 py-1 rounded-full bg-white/10 text-brand-mint-bright">
                  OEM Manufacturer
                </span>
              </div>

              <h2 className="font-display font-extrabold text-2xl text-white mb-1">
                Seller Sandbox
              </h2>
              <p className="font-mono text-xs text-slate-400 mb-4">
                Apex Industrial Supplies Pvt Ltd · GSTIN 27AAPFU0939F1ZV
              </p>

              <ul className="space-y-2.5 text-sm text-slate-300 mb-8">
                {[
                  'Add, edit & manage industrial SKU stock levels',
                  'Respond to live buyer RFQs with custom quotes',
                  'Advance order fulfillment (Processing → Delivered)',
                  'Monitor revenue telemetry & message buyers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brand-mint-bright shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleLaunch('seller')}
              disabled={!!launching}
              className="btn-tactile min-h-[48px] w-full py-3.5 px-5 rounded-xl bg-brand-mint hover:bg-brand-mint-bright text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {launching === 'seller' ? 'Launching Seller Sandbox...' : 'Launch Seller Sandbox'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Footer Separation Notice */}
        <div className="mt-10 rounded-2xl bg-white/80 border border-brand-dark/10 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-dark/70">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Database className="w-4 h-4 text-brand-mint-dark" />
              Backed by live MongoDB Atlas
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-brand-mint-dark" />
              Separated from Production Accounts
            </span>
          </div>
          <div className="flex items-center gap-4 font-semibold">
            <Link to="/login" className="text-brand-dark hover:text-brand-mint-dark">
              Production Login →
            </Link>
            <Link to="/signup" className="text-brand-mint-dark hover:underline">
              Create Production Account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
