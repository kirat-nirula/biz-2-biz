import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STATS = [
  { value: 12400, suffix: '+', label: 'Verified Suppliers', sub: 'GST & ISO audited plants' },
  { value: 48500, suffix: '+', label: 'Monthly Bulk Orders', sub: 'Escrow-protected volume' },
  { value: 28, suffix: '', label: 'Industrial Corridors', sub: 'Pan-India freight network' },
  { value: 99.9, suffix: '%', label: 'Platform Uptime', sub: 'MongoDB Atlas HA cluster', decimals: 1 },
];

export default function Stats() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const counters = sectionRef.current?.querySelectorAll('.stat-counter');
      counters?.forEach((el) => {
        const target = parseFloat(el.dataset.target || '0');
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = decimals
              ? obj.val.toFixed(decimals)
              : Math.round(obj.val).toLocaleString('en-IN');
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section id="metrics" ref={sectionRef} className="bg-white border-y border-brand-dark/8 py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`space-y-1.5 ${idx !== 0 ? 'lg:border-l lg:border-brand-dark/10 lg:pl-8' : ''}`}
            >
              <div className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-brand-dark tabular-nums tracking-tight">
                <span
                  className="stat-counter"
                  data-target={stat.value}
                  data-decimals={stat.decimals || 0}
                >
                  {stat.decimals ? stat.value.toFixed(stat.decimals) : stat.value.toLocaleString('en-IN')}
                </span>
                <span className="text-brand-mint">{stat.suffix}</span>
              </div>
              <div className="font-semibold text-sm text-brand-dark">{stat.label}</div>
              <div className="text-xs text-brand-dark/55">{stat.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
