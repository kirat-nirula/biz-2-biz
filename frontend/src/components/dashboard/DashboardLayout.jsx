import React from 'react';
import Sidebar from './Sidebar';

const DashboardLayout = ({ children, containerRef }) => {
  return (
    <div 
      className="fixed inset-0 z-50 flex bg-brand-light text-slate-800 font-sans overflow-hidden" 
      ref={containerRef}
    >
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-y-auto bg-brand-light relative">
        {/* Background Ambient Glow Elements for Antigravity Vibe */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-mint/10 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>
        
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
