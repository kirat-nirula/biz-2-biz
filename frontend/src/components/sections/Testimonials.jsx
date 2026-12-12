import React from 'react';
import { Star, BadgeCheck } from 'lucide-react';

const TESTIMONIALS = [
  {
    quote:
      'Cutting our Grade-A steel pipe sourcing cycle from 11 days down to 36 hours changed how we bid on metro infrastructure tenders.',
    author: 'Arjun Sharma',
    role: 'VP Procurement · Arjun Constructions Pvt Ltd',
    metric: '18% Savings',
  },
  {
    quote:
      'Every buyer inquiry arrives with exact quantities, delivery site, and GST credentials. Our quote-to-order conversion doubled in one quarter.',
    author: 'Vikram Mehta',
    role: 'Director · Apex Industrial Supplies',
    metric: '2.1x Conversion',
  },
  {
    quote:
      'Having real-time order tracking, supplier messaging, and automated GST invoices in one dashboard saved our ops team 20+ hours weekly.',
    author: 'Neha Deshmukh',
    role: 'Head of Sales · VoltGrid Power Systems',
    metric: '99.4% SLA',
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 lg:py-26 bg-white border-t border-brand-dark/8">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-brand-mint-dark font-semibold">
              VERIFIED TRADE PARTNERS
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark leading-[1.1]">
              Trusted by industrial buyers &amp; OEM manufacturers.
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-sage-soft border border-brand-mint/20 text-xs font-mono font-semibold text-brand-dark">
            <BadgeCheck className="w-4 h-4 text-brand-mint-dark" />
            4.9 / 5.0 ACROSS 1,400+ AUDITED ORDERS
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.author}
              className="card-lift rounded-2xl bg-brand-light border border-brand-dark/10 p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-brand-mint-dark bg-brand-mint/12 px-2.5 py-1 rounded-md">
                    {t.metric}
                  </span>
                </div>
                <p className="text-sm sm:text-[15px] text-brand-dark/85 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-brand-dark/8">
                <div className="font-display font-bold text-sm text-brand-dark">{t.author}</div>
                <div className="text-xs text-brand-dark/55 mt-0.5">{t.role}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
