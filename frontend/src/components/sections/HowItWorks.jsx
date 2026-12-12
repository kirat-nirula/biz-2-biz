import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Search, FileText, ShieldCheck, Truck } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  {
    num: '01',
    icon: Search,
    title: 'Discover Audited OEMs',
    metric: '12,400+ Plants',
    desc: 'Filter ISO-certified manufacturers by category, MOQ, live stock depth, and verified GST credentials.',
  },
  {
    num: '02',
    icon: FileText,
    title: 'Issue Structured RFQs',
    metric: '< 2hr Quotes',
    desc: 'Broadcast exact specs, target pricing, and delivery timelines to receive comparable quotes fast.',
  },
  {
    num: '03',
    icon: ShieldCheck,
    title: 'Lock Escrow & GST Invoice',
    metric: '18% GST Auto',
    desc: 'Convert accepted quotes into compliant purchase orders with automated GST invoicing and atomic stock reservation.',
  },
  {
    num: '04',
    icon: Truck,
    title: 'Track Dispatch to Dock',
    metric: 'Live Telemetry',
    desc: 'Monitor processing, shipment, and delivery milestones in real time while messaging suppliers directly.',
  },
];

export default function HowItWorks() {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Playbook #13: Scroll-Driven SVG Route Drawing (scrubbed cleanly with zero layout overlap)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const path = pathRef.current;
        if (!path) return;
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

        gsap.to(path, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            end: 'bottom 58%',
            scrub: 0.6,
            onUpdate: (self) => {
              const idx = Math.min(3, Math.floor(self.progress * 4));
              setActiveStep(idx);
            },
          },
        });
      });

      // Mobile / Tablet: No pinning (Playbook Page 8 mobile rule) — crisp scroll-triggered stagger
      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hiw-card', {
          y: 24,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="py-16 sm:py-20 lg:py-26 bg-brand-light relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12">
          <div className="max-w-2xl space-y-2.5">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-brand-mint-dark font-semibold">
              PROCUREMENT WORKFLOW
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.6rem] text-brand-dark leading-[1.1]">
              Four disciplined steps from sourcing to dock delivery.
            </h2>
            <p className="text-sm sm:text-base text-brand-dark/68">
              Scroll to trace how every industrial order moves through our verified supply rail.
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-2 font-mono text-xs text-brand-dark/60 bg-white px-4 py-2 rounded-xl border border-brand-dark/10">
            <span className="w-2 h-2 rounded-full bg-brand-mint" />
            STAGE 0{activeStep + 1} / 04 · {STEPS[activeStep].title.toUpperCase()}
          </div>
        </div>

        {/* Desktop Scrubbed SVG Supply-Chain Journey Track */}
        <div className="hidden lg:block mb-8 relative">
          <svg viewBox="0 0 1120 56" className="w-full h-14 overflow-visible" aria-hidden="true">
            <path
              d="M 40 28 C 200 28, 220 8, 380 28 C 540 48, 580 8, 740 28 C 900 48, 940 28, 1080 28"
              fill="none"
              stroke="#cfe3dc"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              ref={pathRef}
              d="M 40 28 C 200 28, 220 8, 380 28 C 540 48, 580 8, 740 28 C 900 48, 940 28, 1080 28"
              fill="none"
              stroke="#00b386"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {[40, 380, 740, 1080].map((cx, i) => (
              <g key={cx} transform={`translate(${cx}, 28)`}>
                <circle
                  r={activeStep >= i ? 10 : 7}
                  fill={activeStep >= i ? '#00b386' : '#ffffff'}
                  stroke="#00b386"
                  strokeWidth="2.5"
                  style={{ transition: 'all 220ms cubic-bezier(0.23, 1, 0.32, 1)' }}
                />
                <circle r="3" fill={activeStep >= i ? '#ffffff' : '#00b386'} />
              </g>
            ))}
          </svg>
        </div>

        {/* 4 Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeStep === idx;
            return (
              <div
                key={step.num}
                onMouseEnter={() => setActiveStep(idx)}
                className={`hiw-card card-lift rounded-2xl p-6 flex flex-col justify-between border transition-colors duration-200 ${
                  isActive
                    ? 'bg-brand-navy text-white border-brand-navy shadow-[0_20px_44px_-16px_rgba(9,30,46,0.38)]'
                    : 'bg-white text-brand-dark border-brand-dark/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                        isActive
                          ? 'bg-brand-mint/20 border-brand-mint/40 text-brand-mint-bright'
                          : 'bg-brand-sage-soft border-brand-mint/20 text-brand-mint-dark'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`font-mono text-xs font-bold ${
                        isActive ? 'text-brand-mint-bright' : 'text-brand-dark/35'
                      }`}
                    >
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2">{step.title}</h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isActive ? 'text-slate-300' : 'text-brand-dark/65'
                    }`}
                  >
                    {step.desc}
                  </p>
                </div>
                <div
                  className={`mt-6 pt-4 border-t flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider font-semibold ${
                    isActive
                      ? 'border-white/10 text-brand-mint-bright'
                      : 'border-brand-dark/6 text-brand-mint-dark'
                  }`}
                >
                  <span>{step.metric}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-mint" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
