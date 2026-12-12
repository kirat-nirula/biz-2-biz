import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FlaskConical } from 'lucide-react';

export default function CTA() {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-20 bg-brand-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="relative rounded-3xl bg-brand-navy bg-navy-grid text-white px-6 sm:px-14 py-12 sm:py-18 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_28px_60px_-20px_rgba(9,30,46,0.45)]">
          <div className="max-w-xl space-y-4">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-brand-mint-bright font-semibold">
              READY TO MODERNIZE PROCUREMENT?
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl leading-[1.1] text-white">
              Launch your verified B2B trade workspace today.
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Register your business for full production access, or explore our isolated Buyer &amp; Seller Sandbox Demo first.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('/signup')}
              className="btn-tactile min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-mint text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] hover:bg-brand-mint-bright cursor-pointer"
            >
              Register Business
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/demo')}
              className="btn-tactile min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/18 text-white border border-white/15 font-mono text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
            >
              <FlaskConical className="w-4 h-4 text-brand-mint-bright" />
              Open Demo Sandbox
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
