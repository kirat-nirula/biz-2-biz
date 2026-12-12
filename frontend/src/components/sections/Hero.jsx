import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ShieldCheck, FlaskConical, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import IsometricSupplyAnatomy from './IsometricSupplyAnatomy';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SCRAMBLE_TARGET = 'GST-VERIFIED B2B TRADE OS';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·';

export default function Hero() {
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [badgeText, setBadgeText] = useState(SCRAMBLE_TARGET);

  // Playbook #18: Lightweight Text Scramble decoding effect on hero eyebrow
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    let frame = 0;
    const totalFrames = 22;
    const id = setInterval(() => {
      frame += 1;
      const resolved = Math.floor((frame / totalFrames) * SCRAMBLE_TARGET.length);
      const next = SCRAMBLE_TARGET.split('')
        .map((ch, i) => {
          if (ch === ' ') return ' ';
          if (i < resolved) return ch;
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      setBadgeText(next);
      if (frame >= totalFrames) {
        setBadgeText(SCRAMBLE_TARGET);
        clearInterval(id);
      }
    }, 32);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Playbook #17 + #23: Split-line masked reveal + coordinated Hero Timeline
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('.hero-eyebrow', { y: 14, opacity: 0, duration: 0.45 })
          .from(
            '.hero-line-inner',
            {
              yPercent: 112,
              opacity: 0,
              duration: 0.72,
              stagger: 0.09,
              clearProps: 'transform',
            },
            '-=0.22'
          )
          .from(
            '.hero-fade',
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              clearProps: 'transform',
            },
            '-=0.38'
          )
          .from(
            '.hero-visual',
            {
              y: 26,
              opacity: 0,
              scale: 0.97,
              duration: 0.75,
              clearProps: 'transform',
            },
            '-=0.52'
          );
      });

      // Playbook #12: Gentle multi-layer parallax on desktop only (mobile stays crisp & fast)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero-orb-1', {
          y: 120,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
        gsap.to('.hero-orb-2', {
          y: -90,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="relative pt-24 pb-14 sm:pt-28 sm:pb-20 lg:pt-34 lg:pb-26 overflow-hidden bg-gradient-to-br from-brand-sage via-[#d9efe7] to-brand-sage-soft bg-editorial-grid"
    >
      {/* Parallax Ambient Orbs */}
      <div
        className="hero-orb-1 pointer-events-none absolute -top-24 -left-24 w-80 sm:w-96 h-80 sm:h-96 rounded-full opacity-45 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(0,179,134,0.28) 0%, transparent 70%)' }}
      />
      <div
        className="hero-orb-2 pointer-events-none absolute bottom-0 right-0 w-80 sm:w-[34rem] h-80 sm:h-[34rem] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(9,30,46,0.12) 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="hero-eyebrow inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-brand-dark/10 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-brand-mint" />
              <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-dark/80">
                {badgeText}
              </span>
            </div>

            {/* Split-Line Masked Headline */}
            <h1 className="font-display font-extrabold text-[2.25rem] sm:text-5xl lg:text-[3.55rem] leading-[1.06] text-brand-dark">
              <span className="block overflow-hidden">
                <span className="hero-line-inner block">Predict &amp; improve</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line-inner block text-brand-navy">B2B supply chain</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line-inner block">performance.</span>
              </span>
            </h1>

            <p className="hero-fade text-sm sm:text-base lg:text-lg text-brand-dark/72 max-w-xl leading-relaxed">
              We give manufacturers, wholesalers, and EPC buyers one unified operating system to source verified industrial stock, negotiate RFQs in real time, and settle GST-compliant bulk orders.
            </p>

            {/* Primary Production CTA + Separated Sandbox Demo CTA */}
            <div className="hero-fade flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={() =>
                  navigate(
                    user
                      ? `/dashboard/${profile?.role === 'seller' ? 'seller' : 'buyer'}`
                      : '/signup'
                  )
                }
                className="btn-tactile min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-brand-mint text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] shadow-[0_14px_30px_-8px_rgba(0,179,134,0.48)] hover:bg-brand-mint-dark cursor-pointer"
              >
                {user ? 'Open Production Dashboard' : 'Create Business Account'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('/demo')}
                className="btn-tactile min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/85 hover:bg-white text-brand-dark border border-brand-dark/14 font-semibold text-sm cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-brand-mint-dark" />
                Try Demo Sandbox
              </button>
            </div>

            {/* Trust Micro-Badges */}
            <div className="hero-fade pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-brand-dark/65">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand-mint-dark shrink-0" />
                MongoDB Atlas Encrypted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-brand-mint-dark shrink-0" />
                Sub-2hr Verified Quotes
              </span>
            </div>
          </div>

          {/* Right Signature Interactive Isometric Anatomy */}
          <div className="lg:col-span-6 hero-visual">
            <IsometricSupplyAnatomy />
          </div>
        </div>
      </div>
    </section>
  );
}
