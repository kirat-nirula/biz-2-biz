import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HowItWorks = () => {
  const container = useRef();

  useGSAP(() => {
    const steps = gsap.utils.toArray('.step-card');
    
    gsap.from(steps, {
      y: 100,
      opacity: 0,
      duration: 0.8,
      stagger: 0.2,
      scrollTrigger: {
        trigger: container.current,
        start: "top 80%",
        end: "bottom 60%",
        toggleActions: "play none none reverse"
      }
    });
  }, { scope: container });

  const steps = [
    { title: "Sign Up", desc: "Create your free business profile and verify your credentials.", num: "01" },
    { title: "Discover", desc: "Search through millions of products and verified global suppliers.", num: "02" },
    { title: "Connect", desc: "Use our real-time messaging to negotiate directly with partners.", num: "03" },
    { title: "Transact", desc: "Place secure orders and track logistics seamlessly on-platform.", num: "04" },
  ];

  return (
    <section ref={container} className="py-24 bg-brand-light relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-brand-dark mb-4">How It Works</h2>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg">Four simple steps to digitize and scale your supply chain operations.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => (
            <div key={idx} className="step-card glass-card p-8 group overflow-hidden">
              <div className="text-6xl font-black text-brand-mint/5 absolute -right-4 -bottom-4 group-hover:scale-110 group-hover:text-brand-mint/10 transition-all duration-300">
                {step.num}
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-3 relative z-10">{step.title}</h3>
              <p className="text-slate-600 relative z-10">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
