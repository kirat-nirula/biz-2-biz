import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Button from '../ui/Button';

const CTA = () => {
  return (
    <section className="py-32 relative flex items-center justify-center overflow-hidden bg-white">
      {/* Dynamic Background */}
      <motion.div 
        className="absolute inset-0 z-0 bg-brand-dark"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAzNHYtbDItMi0yIDJ2OGwtMiAyLTItMnYtOGwyLTItMi0ydi04bDItMi0yIDJ2OGwyLTIgMiAydjh6IiBmaWxsPSIjZmZmZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDIiLz48L2c+PC9zdmc+')]"></div>
      </motion.div>

      <div className="max-w-5xl mx-auto px-8 relative z-10 w-full">
        <motion.div 
          className="glass-card-dark p-12 md:p-20 flex flex-col items-center text-center isometric-view hover:rotate-0 transition-transform duration-1000 ease-out border-brand-mint/20"
          initial={{ y: 100, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 50, damping: 20 }}
        >
          <motion.div 
             className="w-20 h-20 bg-brand-mint rounded-2xl mb-8 -mt-24 shadow-antigravity flex items-center justify-center transform rotate-12"
             animate={{ rotate: [12, -12, 12] }}
             transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
             <div className="w-8 h-8 bg-white rounded-full"></div>
          </motion.div>
          
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
            Ready to revolutionize global trade?
          </h2>
          <p className="text-slate-300 text-lg md:text-xl max-w-2xl mb-12">
            Join thousands of verified buyers and suppliers building the future of autonomous, resilient supply chains.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="primary" className="py-4 px-8 text-lg font-bold shadow-brand-mint/20 hover:shadow-brand-mint/40 hover:-translate-y-1 transition-all">
              Create Free Account
            </Button>
            <Button variant="darkOutline" className="py-4 px-8 text-lg font-bold bg-white/5 border-white/20 hover:bg-white/10 flex items-center justify-center gap-2 group text-white">
              Talk to Sales 
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
