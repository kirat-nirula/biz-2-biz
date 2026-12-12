import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Layers, ShieldCheck, Truck, FileSpreadsheet } from 'lucide-react';

const STACK_LAYERS = [
  {
    id: 'telemetry',
    title: '04 · Live Dispatch Telemetry',
    desc: 'Real-time order state tracking from factory floor to site delivery.',
    color: '#00c896',
    icon: Truck,
  },
  {
    id: 'escrow',
    title: '03 · GST Invoice & Escrow Rail',
    desc: 'Automated 18% GST calculation, HSN compliance & secure settlement.',
    color: '#38bdf8',
    icon: FileSpreadsheet,
  },
  {
    id: 'rfq',
    title: '02 · Multi-Vendor RFQ Engine',
    desc: 'Structured quote comparison, lead-time SLAs & instant PO conversion.',
    color: '#f59e0b',
    icon: Layers,
  },
  {
    id: 'catalog',
    title: '01 · Verified Industrial Catalog',
    desc: 'Atomic inventory sync across ISO-certified Indian manufacturers.',
    color: '#a7f3d0',
    icon: ShieldCheck,
  },
];

export default function Features() {
  const navigate = useNavigate();
  const [activeLayer, setActiveLayer] = useState(0);

  // Spring-smoothed pointer tilt for the Emerald Sliced-Sphere Graphic (Emil Kowalski skill)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-120, 120], [-14, 14]), { stiffness: 120, damping: 14 });
  const rotateX = useSpring(useTransform(mouseY, [-120, 120], [14, -14]), { stiffness: 120, damping: 14 });

  const handleSphereMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleSphereLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section id="capabilities" className="w-full">
      {/* Iconic Two-Tone Split Feature Showcase (Directly inspired by UI IDEA.webp) */}
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* LEFT PANEL: Vibrant Emerald */}
        <div
          onMouseMove={handleSphereMove}
          onMouseLeave={handleSphereLeave}
          className="relative bg-brand-mint text-white px-8 sm:px-14 py-16 lg:py-22 flex flex-col justify-between overflow-hidden"
        >
          <div className="relative z-10 max-w-md space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/80 font-semibold">
              SUPPLIER INTELLIGENCE
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl leading-[1.1] text-white">
              Inside the OS for industrial trade.
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Where procurement rigor meets verified manufacturing capacity — compare bulk pricing, inspect ISO certifications, and lock in reliable dispatch windows without cold-calling brokers.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] hover:bg-brand-darker cursor-pointer"
            >
              Explore Suppliers
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive 3D Sliced Sphere Graphic */}
          <div className="relative mt-10 lg:mt-0 lg:self-end flex items-center justify-center" style={{ perspective: 700 }}>
            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              className="w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-center gap-2.5"
            >
              {[38, 66, 86, 98, 100, 96, 84, 64, 36].map((widthPct, idx) => (
                <div
                  key={idx}
                  style={{
                    width: `${widthPct}%`,
                    transform: `translateZ(${(4 - Math.abs(4 - idx)) * 6}px)`,
                  }}
                  className="h-3 rounded-full bg-gradient-to-r from-[#a7f3d0] via-white/90 to-[#065f46]/55 shadow-[0_8px_16px_-4px_rgba(6,78,59,0.35)]"
                />
              ))}
            </motion.div>
          </div>
        </div>

        {/* RIGHT PANEL: Deep Midnight Navy Mission Control */}
        <div className="relative bg-brand-navy bg-navy-grid text-white px-8 sm:px-14 py-16 lg:py-22 flex flex-col justify-between overflow-hidden">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-center h-full">
            <div className="xl:col-span-6 space-y-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand-mint-bright font-semibold">
                TRADE MISSION CONTROL
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl leading-[1.1] text-white">
                Mission control for high-performing supply chains.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                With real-time MongoDB-backed workflows, every RFQ, catalog SKU, GST invoice, and shipment status stays synchronized across your buyer and seller teams.
              </p>

              {/* Active Layer Readout */}
              <div className="p-4 rounded-2xl bg-white/6 border border-white/10 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-brand-mint-bright">
                  {STACK_LAYERS[activeLayer].title}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {STACK_LAYERS[activeLayer].desc}
                </p>
              </div>

              <button
                onClick={() => navigate('/login')}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-mint text-white font-mono text-xs font-semibold uppercase tracking-[0.1em] hover:bg-brand-mint-bright cursor-pointer"
              >
                Get Started
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Interactive Exploded Isometric 4-Layer Stack */}
            <div className="xl:col-span-6 flex flex-col items-center justify-center py-4">
              <div className="relative w-60 h-64 flex items-center justify-center">
                {STACK_LAYERS.map((layer, idx) => {
                  const isSelected = activeLayer === idx;
                  const baseOffset = (idx - 1.5) * 34;
                  const lift = isSelected ? -14 : 0;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onMouseEnter={() => setActiveLayer(idx)}
                      onClick={() => setActiveLayer(idx)}
                      style={{
                        transform: `translateY(${baseOffset + lift}px) rotateX(55deg) rotateZ(-45deg) scale(${isSelected ? 1.06 : 1})`,
                        zIndex: STACK_LAYERS.length - idx,
                        transition: 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1), border-color 200ms ease, box-shadow 200ms ease',
                      }}
                      className={`absolute w-36 h-36 rounded-2xl border-2 cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-brand-navy/95 border-brand-mint-bright shadow-[0_20px_40px_-10px_rgba(0,200,150,0.45)]'
                          : 'bg-[#102b40]/90 border-white/20 hover:border-white/45'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: layer.color }}
                      />
                      <span className="font-mono text-[10px] font-bold tracking-wider text-white/90">
                        L0{4 - idx}
                      </span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 mt-4">
                Hover or click layers to inspect architecture
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
