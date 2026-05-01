import React from 'react';
import { Download, UserPlus, Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
  const { signOut } = useAuth();
  
  return (
    <header className="h-16 px-6 flex items-center justify-between shrink-0 sticky top-0 z-10 glass-card mx-6 mt-6 !rounded-2xl border-white/80">
      <button className="md:hidden text-slate-500 hover:text-brand-dark transition-colors">
        <Menu size={20} />
      </button>
      
      <div className="hidden md:flex flex-1"></div>

      <div className="flex items-center gap-4">
        <button className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 hover:bg-white transition-colors text-sm font-medium text-slate-700 bg-white/50 shadow-sm">
          <Download size={14} className="text-brand-mint" />
          <span className="hidden sm:inline">Export Report</span>
        </button>
        <button className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 hover:bg-white transition-colors text-sm font-medium text-slate-700 bg-white/50 shadow-sm">
          <UserPlus size={14} className="text-brand-mint" />
          <span className="hidden sm:inline">Add Member</span>
        </button>
        <button onClick={() => signOut()} className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center overflow-hidden shadow-sm hover:ring-2 hover:ring-brand-mint transition-all">
          <div className="w-full h-full bg-gradient-to-br from-brand-mint to-blue-500"></div>
        </button>
      </div>
    </header>
  );
};
export default Header;
