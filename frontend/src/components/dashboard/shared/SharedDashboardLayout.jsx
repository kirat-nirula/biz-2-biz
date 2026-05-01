import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import DynamicSidebar from './DynamicSidebar';
import TopHeader from './TopHeader';
import { Menu } from 'lucide-react';

const SharedDashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-outfit">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[90] lg:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop and Mobile */}
      <aside className={`
        fixed lg:relative z-[100] h-full transition-all duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0 w-0 lg:w-72'}
      `}>
        <DynamicSidebar onClose={() => setIsSidebarOpen(false)} />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopHeader />
        
        {/* Mobile Sidebar Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="lg:hidden fixed bottom-6 left-6 z-[80] w-14 h-14 bg-slate-800 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all outline-none"
        >
          <Menu size={24} />
        </button>

        <main className="flex-1 overflow-y-auto p-4 lg:p-10 scrollbar-hide">
          <div className="max-w-7xl mx-auto w-full pb-10 lg:pb-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default SharedDashboardLayout;
