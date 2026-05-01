import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '../ui/Button';

const Features = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const yTransform1 = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const yTransform2 = useTransform(scrollYProgress, [0, 1], [-50, 50]);

  return (
    <section ref={ref} className="flex flex-col md:flex-row w-full mt-auto">
      <motion.div 
        style={{ y: yTransform1 }}
        className="flex-1 bg-brand-mint text-white p-16 md:p-24 flex flex-col justify-center min-h-[450px] relative overflow-hidden group"
      >
        <motion.h2 
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-4xl font-bold mb-6 leading-tight max-w-md relative z-10 tracking-tight"
        >
          Inside the shop for B2B problem solving.
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-white/90 text-lg max-w-md relative z-10 leading-relaxed"
        >
          Where intellectual rigor meets international trade expertise, and where passionate people with practical experience can map their own growth path.
        </motion.p>
        
        {/* Abstract rings element */}
        <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full border-[20px] border-white/10 group-hover:scale-110 transition-transform duration-700"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full border-[20px] border-white/10 group-hover:scale-110 transition-transform duration-700 delay-100"></div>
      </motion.div>
      
      <motion.div 
        style={{ y: yTransform2 }}
        className="flex-1 bg-brand-dark text-white p-16 md:p-24 flex flex-col justify-center min-h-[450px] relative overflow-hidden"
      >
        <motion.h2 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-4xl font-bold mb-6 leading-tight max-w-sm relative z-10 tracking-tight"
        >
          Mission control for high-performing supply chains.
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-slate-300 text-lg max-w-md relative z-10 mb-10 leading-relaxed"
        >
          With our data-driven insights, we help you envision and build tomorrow's vital trading infrastructure.
        </motion.p>
        <motion.div 
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6, delay: 0.4 }}
           viewport={{ once: true }}
           className="relative z-10"
        >
          <Button variant="darkOutline" className="gap-2 group">
            Get Started 
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
        
        {/* Tech abstract element */}
        <motion.div 
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute right-0 bottom-0 opacity-20 pointer-events-none"
        >
           <svg width="300" height="300" viewBox="0 0 100 100" className="translate-x-1/4 translate-y-1/4">
             <rect x="10" y="10" width="80" height="20" fill="currentColor" opacity="0.3" rx="2" />
             <rect x="10" y="40" width="80" height="20" fill="currentColor" opacity="0.5" rx="2" />
             <rect x="10" y="70" width="80" height="20" fill="currentColor" opacity="0.7" rx="2" />
           </svg>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Features;
