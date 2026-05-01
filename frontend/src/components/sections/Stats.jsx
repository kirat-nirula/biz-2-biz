import React, { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const StatItem = ({ endValue, label, suffix = '+' }) => {
  const numRef = useRef(null);

  useGSAP(() => {
    gsap.from(numRef.current, {
      innerText: 0,
      duration: 2,
      snap: { innerText: 1 },
      scrollTrigger: {
        trigger: numRef.current,
        start: "top 85%",
        toggleActions: "play none none none"
      }
    });
  });

  return (
    <div className="glass-card-dark p-6 flex flex-col items-center justify-center isometric-hover">
      <div className="text-5xl font-black text-brand-mint mb-2 flex">
        <span ref={numRef}>{endValue}</span>{suffix}
      </div>
      <div className="text-slate-300 font-medium tracking-wide uppercase text-sm">
        {label}
      </div>
    </div>
  );
};

const Stats = () => {
  return (
    <section className="py-24 bg-brand-dark relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
        <div className="w-[800px] h-[800px] rounded-full border border-white/20 absolute"></div>
        <div className="w-[600px] h-[600px] rounded-full border border-white/20 absolute"></div>
        <div className="w-[400px] h-[400px] rounded-full border border-white/20 absolute"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatItem endValue={500} label="Verified Suppliers" suffix="K+" />
          <StatItem endValue={2} label="Daily Transactions" suffix="M+" />
          <StatItem endValue={180} label="Countries Served" suffix="" />
          <StatItem endValue={99} label="Uptime Reliability" suffix="%" />
        </div>
      </div>
    </section>
  );
};

export default Stats;
