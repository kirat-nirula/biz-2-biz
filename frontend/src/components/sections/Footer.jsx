import React from 'react';
import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="col-span-1 md:col-span-1"
          >
            <div className="font-extrabold text-2xl flex items-center gap-2 text-brand-dark mb-6">
              <div className="w-6 h-6 rounded-full bg-[repeating-linear-gradient(0deg,#0f172a,#0f172a_2px,transparent_2px,transparent_4px)]"></div>
              B2B Market
            </div>
            <p className="text-slate-500 text-sm">
              Empowering global trade with intelligent supply chain prediction and verified B2B relationships.
            </p>
          </motion.div>
          
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ delay: 0.1 }}
          >
            <h4 className="font-bold text-slate-900 mb-4">Platform</h4>
            <ul className="space-y-3 text-slate-500 text-sm">
              <li><a href="#" className="hover:text-brand-mint transition-colors">Browse Products</a></li>
              <li><a href="#" className="hover:text-brand-mint transition-colors">For Suppliers</a></li>
              <li><a href="#" className="hover:text-brand-mint transition-colors">Enterprise API</a></li>
            </ul>
          </motion.div>

          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ delay: 0.2 }}
          >
            <h4 className="font-bold text-slate-900 mb-4">Company</h4>
            <ul className="space-y-3 text-slate-500 text-sm">
              <li><a href="#" className="hover:text-brand-mint transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-brand-mint transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-brand-mint transition-colors">Contact Support</a></li>
            </ul>
          </motion.div>
          
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ delay: 0.3 }}
          >
            <h4 className="font-bold text-slate-900 mb-4">Newsletter</h4>
            <p className="text-slate-500 text-sm mb-4">Subscribe to our latest trade insights.</p>
            <div className="flex">
              <input type="email" placeholder="Email address" className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-l-md w-full focus:outline-none focus:ring-1 focus:ring-brand-mint" />
              <button className="bg-brand-mint text-white px-4 py-2 rounded-r-md font-medium text-sm hover:bg-[#00a380] transition-colors">Go</button>
            </div>
          </motion.div>
        </div>
        
        <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center bg-white gap-4">
          <p className="text-slate-400 text-sm">© {new Date().getFullYear()} B2B Marketplace. All rights reserved.</p>
          <div className="flex gap-4 text-sm text-slate-400">
            <a href="#" className="hover:text-slate-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
