import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useGSAP } from '@gsap/react';
import { motion, AnimatePresence } from 'framer-motion';

gsap.registerPlugin(MotionPathPlugin, useGSAP);

const NODES = [
  {
    id: 'factory',
    label: 'Manufacturer Hub',
    code: 'NODE-01 · PUNE',
    metric: '99.4% On-Time',
    detail: 'ISO 9001 steel, valves & hydraulic OEMs with live stock telemetry.',
    pinX: 168,
    pinY: 162,
    color: '#00b386',
  },
  {
    id: 'escrow',
    label: 'GST & Escrow Rail',
    code: 'NODE-02 · AUDIT',
    metric: '100% GST Verified',
    detail: 'Automated e-invoicing, HSN validation & milestone escrow release.',
    pinX: 318,
    pinY: 112,
    color: '#2563eb',
  },
  {
    id: 'logistics',
    label: 'Freight Corridor',
    code: 'NODE-03 · TRANSIT',
    metric: '42 hrs Avg SLA',
    detail: 'Real-time dispatch tracking across 28 industrial corridors.',
    pinX: 432,
    pinY: 186,
    color: '#f59e0b',
  },
  {
    id: 'buyer',
    label: 'Enterprise Buyer',
    code: 'NODE-04 · EPC',
    metric: '18% Cost Saved',
    detail: 'Multi-vendor RFQ bidding & atomic bulk inventory reservation.',
    pinX: 288,
    pinY: 256,
    color: '#00b386',
  },
];

export default function IsometricSupplyAnatomy() {
  const [activeId, setActiveId] = useState('escrow');
  const svgRef = useRef(null);
  const activeNode = NODES.find((n) => n.id === activeId) || NODES[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1) SVG Line Drawing (DrawSVG technique using strokeDasharray/offset)
        const drawPaths = svgRef.current?.querySelectorAll('.iso-draw-route');
        drawPaths?.forEach((path, idx) => {
          const len = path.getTotalLength();
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.4,
            delay: 0.25 + idx * 0.18,
            ease: 'power2.out',
          });
        });

        // 2) SVG Marching Dash Line on return route
        gsap.to('.iso-marching-line', {
          strokeDashoffset: -40,
          duration: 1.8,
          repeat: -1,
          ease: 'none',
        });

        // 3) MotionPathPlugin: Cargo packets flowing along curved trade routes
        gsap.to('.iso-packet-1', {
          motionPath: {
            path: '#iso-trade-route-1',
            align: '#iso-trade-route-1',
            alignOrigin: [0.5, 0.5],
          },
          duration: 3.6,
          repeat: -1,
          ease: 'none',
        });

        gsap.to('.iso-packet-2', {
          motionPath: {
            path: '#iso-trade-route-2',
            align: '#iso-trade-route-2',
            alignOrigin: [0.5, 0.5],
          },
          duration: 4.2,
          repeat: -1,
          ease: 'none',
          delay: 0.8,
        });

        // 4) Subtle floating infinite loop on central control tower beacon
        gsap.to('.iso-tower-beacon', {
          y: -5,
          duration: 1.8,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });
      });

      return () => mm.revert();
    },
    { scope: svgRef }
  );

  return (
    <div ref={svgRef} className="relative w-full select-none">
      <div className="relative rounded-2xl sm:rounded-3xl bg-white/65 backdrop-blur-md border border-white/85 shadow-[0_28px_64px_-20px_rgba(9,30,46,0.16)] p-3.5 sm:p-6 overflow-hidden">
        {/* Top Instrument Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-mint animate-pulse" />
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-brand-dark/75 font-semibold">
              LIVE TRADE TOPOLOGY · MONGODB ATLAS
            </span>
          </div>
          <span className="font-mono text-[10px] text-brand-mint-dark bg-brand-mint/12 px-2.5 py-0.5 rounded-full font-semibold">
            TAP NODES TO INSPECT
          </span>
        </div>

        {/* Handcrafted Isometric SVG with GSAP DrawSVG + MotionPath */}
        <svg
          viewBox="0 0 560 345"
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Interactive isometric B2B supply chain diagram"
        >
          <defs>
            <linearGradient id="isoPlatform" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e9f6f1" />
              <stop offset="100%" stopColor="#cfe8df" />
            </linearGradient>
            <linearGradient id="mintRoof" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00d19c" />
              <stop offset="100%" stopColor="#009e75" />
            </linearGradient>
            <linearGradient id="towerTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e8f1ee" />
            </linearGradient>
            <filter id="softDrop" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#091e2e" floodOpacity="0.1" />
            </filter>
          </defs>

          {/* Base Isometric Platform Slab */}
          <g filter="url(#softDrop)">
            <polygon points="280,28 530,158 280,298 30,158" fill="url(#isoPlatform)" stroke="#b6dcd0" strokeWidth="1.2" />
            <polygon points="30,158 280,298 280,312 30,172" fill="#b4d8cc" />
            <polygon points="530,158 280,298 280,312 530,172" fill="#9bc7b8" />
          </g>

          {/* Subtle Isometric Road Grid */}
          <g stroke="#b0d5c9" strokeWidth="1" strokeDasharray="3 4" opacity="0.85">
            <line x1="155" y1="93" x2="405" y2="228" />
            <line x1="92" y1="125" x2="342" y2="262" />
            <line x1="217" y1="60" x2="467" y2="193" />
            <line x1="405" y1="93" x2="155" y2="228" />
            <line x1="467" y1="125" x2="217" y2="262" />
            <line x1="342" y1="60" x2="92" y2="193" />
          </g>

          {/* GSAP DrawSVG + Marching Line Trade Routes */}
          <g fill="none" strokeWidth="2.6" strokeLinecap="round">
            <path
              id="iso-trade-route-1"
              className="iso-draw-route"
              d="M 168 182 Q 238 140 318 136 Q 382 152 432 204"
              stroke="#00b386"
              strokeOpacity="0.7"
            />
            <path
              id="iso-trade-route-2"
              className="iso-draw-route"
              d="M 432 204 Q 368 248 288 268 Q 222 232 168 182"
              stroke="#091e2e"
              strokeOpacity="0.4"
            />
            <path
              className="iso-marching-line"
              d="M 168 182 L 288 268"
              stroke="#00b386"
              strokeOpacity="0.45"
              strokeDasharray="6 6"
            />
          </g>

          {/* GSAP MotionPath Cargo/Telemetry Packets */}
          <circle className="iso-packet-1" r="4.5" fill="#00b386" stroke="#ffffff" strokeWidth="1.5" />
          <circle className="iso-packet-2" r="4" fill="#091e2e" stroke="#ffffff" strokeWidth="1.5" />

          {/* Solar / Green Manufacturing Array */}
          <g transform="translate(86, 130)">
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 26}, ${-i * 13})`}>
                <polygon points="0,12 22,0 44,12 22,24" fill="url(#mintRoof)" stroke="#008060" strokeWidth="0.7" />
                <polygon points="0,12 22,24 22,28 0,16" fill="#007a5b" />
                <polygon points="44,12 22,24 22,28 44,16" fill="#00664c" />
              </g>
            ))}
          </g>

          {/* Isometric Building 1: Manufacturer Plant */}
          <g transform="translate(132, 146)">
            <polygon points="36,0 72,18 36,36 0,18" fill="url(#towerTop)" stroke="#c7ddd6" strokeWidth="0.8" />
            <polygon points="0,18 36,36 36,70 0,52" fill="#e1eee9" stroke="#c7ddd6" strokeWidth="0.8" />
            <polygon points="72,18 36,36 36,70 72,52" fill="#c7ddd6" stroke="#b3cfc6" strokeWidth="0.8" />
            <polygon points="36,8 52,16 36,24 20,16" fill="url(#mintRoof)" />
          </g>

          {/* Isometric Building 2: Central GST & Escrow Control Tower */}
          <g transform="translate(278, 72)">
            <polygon points="40,0 80,20 40,40 0,20" fill="url(#towerTop)" stroke="#c7ddd6" strokeWidth="0.9" />
            <polygon points="0,20 40,40 40,104 0,84" fill="#eef6f3" stroke="#c7ddd6" strokeWidth="0.9" />
            <polygon points="80,20 40,40 40,104 80,84" fill="#d0e3dc" stroke="#b8d2c9" strokeWidth="0.9" />
            <g className="iso-tower-beacon">
              <polygon points="40,8 62,19 40,30 18,19" fill="#091e2e" />
              <polygon points="40,12 54,19 40,26 26,19" fill="#00c896" />
            </g>
            {[42, 54, 66, 78].map((y) => (
              <g key={y} opacity="0.65">
                <line x1="8" y1={y} x2="32" y2={y + 12} stroke="#88b0a3" strokeWidth="2.5" />
                <line x1="48" y1={y + 12} x2="72" y2={y} stroke="#739c8f" strokeWidth="2.5" />
              </g>
            ))}
          </g>

          {/* Isometric Building 3: Logistics & Dispatch Depot */}
          <g transform="translate(394, 152)">
            <polygon points="38,0 76,19 38,38 0,19" fill="url(#towerTop)" stroke="#c7ddd6" strokeWidth="0.8" />
            <polygon points="0,19 38,38 38,68 0,49" fill="#e5f1ec" stroke="#c7ddd6" strokeWidth="0.8" />
            <polygon points="76,19 38,38 38,68 76,49" fill="#c3dad2" stroke="#aecbc1" strokeWidth="0.8" />
            <polygon points="38,7 58,17 38,27 18,17" fill="#091e2e" opacity="0.85" />
          </g>

          {/* Isometric Building 4: Enterprise Buyer HQ */}
          <g transform="translate(248, 214)">
            <polygon points="40,0 80,20 40,40 0,20" fill="url(#towerTop)" stroke="#c7ddd6" strokeWidth="0.8" />
            <polygon points="0,20 40,40 40,68 0,48" fill="#edf6f2" stroke="#c7ddd6" strokeWidth="0.8" />
            <polygon points="80,20 40,40 40,68 80,48" fill="#cde1da" stroke="#b6d0c7" strokeWidth="0.8" />
            <polygon points="40,9 58,18 40,27 22,18" fill="url(#mintRoof)" />
          </g>

          {/* Interactive Pin Markers */}
          {NODES.map((node) => {
            const isSelected = node.id === activeId;
            return (
              <g
                key={node.id}
                transform={`translate(${node.pinX}, ${node.pinY})`}
                onClick={() => setActiveId(node.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setActiveId(node.id);
                }}
              >
                {isSelected && (
                  <circle r="20" fill={node.color} opacity="0.22">
                    <animate attributeName="r" values="14;24;14" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.28;0.05;0.28" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  r={isSelected ? 12.5 : 10}
                  fill={node.color}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  style={{ transition: 'r 180ms cubic-bezier(0.23, 1, 0.32, 1)' }}
                />
                <circle r="3.2" fill="#ffffff" />
              </g>
            );
          })}
        </svg>

        {/* Mobile Quick Node Pills */}
        <div className="flex sm:hidden gap-1.5 overflow-x-auto pb-2 pt-1">
          {NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActiveId(n.id)}
              className={`shrink-0 px-2.5 py-1.5 rounded-lg font-mono text-[10px] font-semibold transition-colors ${
                activeId === n.id
                  ? 'bg-brand-navy text-brand-mint-bright'
                  : 'bg-brand-sage-soft text-brand-dark/70'
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>

        {/* Live Telemetry Readout Bar */}
        <div className="mt-1 sm:mt-2 rounded-xl sm:rounded-2xl bg-brand-navy text-white px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNode.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="min-w-0"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-brand-mint-bright font-semibold">
                  {activeNode.code}
                </span>
                <span className="text-white/25">•</span>
                <span className="font-display font-semibold text-sm text-white">
                  {activeNode.label}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {activeNode.detail}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="shrink-0 flex items-center sm:pl-4 sm:border-l border-white/10">
            <span className="font-mono text-xs font-semibold text-brand-mint-bright bg-brand-mint/15 px-3 py-1.5 rounded-lg tabular-nums">
              {activeNode.metric}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
