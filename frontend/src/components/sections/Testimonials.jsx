import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Quote } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    quote: "The spatial analytics and direct supplier connections have cut our procurement cycle by 40%. Absolutely game-changing infrastructure.",
    author: "Elena Rodriguez",
    role: "Director of Supply Chain, Apex Industries"
  },
  {
    quote: "We've scaled our B2B export operations tenfold. The platform's verified networking and seamless transactions give us total peace of mind.",
    author: "James Chen",
    role: "CEO, GlobalTrade Logistics"
  },
  {
    quote: "A remarkably beautiful yet intensely powerful tool. It handles complex international logistics with the elegance of a consumer app.",
    author: "Sarah Jenkins",
    role: "VP Operations, Nexus Corp"
  }
];

const Testimonials = () => {
  const container = useRef(null);

  useGSAP(() => {
    const cards = gsap.utils.toArray('.testimonial-card');
    gsap.from(cards, {
      y: 100,
      opacity: 0,
      rotationX: 45,
      transformPerspective: 1000,
      duration: 1,
      stagger: 0.2,
      ease: "power3.out",
      scrollTrigger: {
        trigger: container.current,
        start: "top 75%",
        toggleActions: "play none none reverse"
      }
    });
  }, { scope: container });

  return (
    <section ref={container} className="py-24 relative overflow-hidden bg-brand-light">
      <div className="absolute -left-40 top-20 w-96 h-96 bg-brand-mint/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-brand-dark mb-4">Trusted by Industry Leaders</h2>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg pt-2">Hear from businesses that have transformed their trade operations through our marketplace.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((item, idx) => (
            <div 
              key={idx} 
              className="testimonial-card glass-card p-10 flex flex-col justify-between isometric-hover relative group cursor-pointer"
            >
              <div className="absolute top-6 right-6 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
                <Quote size={80} className="text-brand-mint" />
              </div>
              <p className="text-slate-700 text-lg leading-relaxed mb-8 relative z-10 italic">
                "{item.quote}"
              </p>
              <div className="relative z-10 border-t border-slate-200/50 pt-6 mt-auto">
                <div className="font-bold text-brand-dark text-lg">{item.author}</div>
                <div className="text-sm text-brand-mint font-medium">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
