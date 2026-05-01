import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Box, Layers } from 'lucide-react';
import Button from '../ui/Button';

const Hero = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.2, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 100, damping: 10 } 
    }
  };

  return (
    <section className="flex flex-col lg:flex-row items-center justify-between px-8 py-20 max-w-7xl mx-auto flex-1 w-full gap-12 overflow-hidden">
      <motion.div 
        className="flex-1 max-w-xl relative shrink-0"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div 
          className="absolute -top-20 -left-20 w-64 h-64 bg-brand-mint/10 rounded-full blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.h1 
          className="text-5xl md:text-6xl font-extrabold text-brand-dark leading-[1.1] tracking-tight mb-6"
          variants={itemVariants}
        >
          Predict & improve B2B supply chain performance.
        </motion.h1>
        <motion.p 
          className="text-lg text-slate-600 mb-10 leading-relaxed max-w-md"
          variants={itemVariants}
        >
          We give businesses the tools to deploy resources where they are needed most. Connect with verified suppliers globally through advanced analytics.
        </motion.p>
        <motion.div variants={itemVariants}>
          <Button variant="primary" className="shadow-xl shadow-brand-mint/20 hover:shadow-2xl hover:shadow-brand-mint/30">
            Try Our Demo Version
          </Button>
        </motion.div>
      </motion.div>
      
      <motion.div 
        className="flex-1 flex justify-end relative w-full h-[300px] md:h-[500px]"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div className="w-full max-w-[500px] h-[400px] glass-card flex items-center justify-center relative my-auto isometric-hover">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-mint/10 to-transparent z-0 rounded-3xl"></div>
          
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="z-10 text-brand-mint/30"
          >
            <Globe size={180} strokeWidth={0.5} />
          </motion.div>
          
          <motion.div 
            className="absolute top-[15%] right-[15%] glass-card p-4 z-20"
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
             <Box className="text-brand-dark" size={32} />
          </motion.div>
          
          <motion.div 
            className="absolute bottom-[20%] left-[15%] glass-card p-4 z-20"
            animate={{ y: [10, -10, 10] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          >
             <Layers className="text-brand-mint" size={32} />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
