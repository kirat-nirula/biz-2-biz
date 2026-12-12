import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-brand-darker text-slate-400 border-t border-white/8">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-mint" />
            <span className="font-display font-extrabold text-white tracking-tight text-lg">
              BIZ 2 BIZ
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-sm">
            Industrial B2B supply chain, RFQ negotiation &amp; GST-compliant trade operating system powered by MongoDB Atlas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
          <a href="/#capabilities" className="hover:text-white transition-colors">Platform Overview</a>
          <a href="/#how-it-works" className="hover:text-white transition-colors">Workflow</a>
          <Link to="/login" className="hover:text-white transition-colors">Partner Login</Link>
          <Link to="/signup" className="hover:text-white transition-colors">Register Business</Link>
        </div>
      </div>
      <div className="border-t border-white/8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
          <span>© 2026 BIZ 2 BIZ Trade Systems. All rights reserved.</span>
          <span>Secured with JWT · Helmet · Zod · MongoDB Atlas</span>
        </div>
      </div>
    </footer>
  );
}
