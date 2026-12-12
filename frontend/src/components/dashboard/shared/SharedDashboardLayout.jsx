import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { FlaskConical, Repeat, LogOut } from 'lucide-react';
import DynamicSidebar from './DynamicSidebar';
import TopHeader from './TopHeader';
import CommandPalette from './CommandPalette';
import { useAuth } from '../../../contexts/AuthContext';

const SharedDashboardLayout = () => {
  const { isDemoMode, profile, devLogin, signOut } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [switchingDemo, setSwitchingDemo] = useState(false);

  const role = profile?.role === 'seller' ? 'seller' : 'buyer';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  const handleSwitchSandbox = async () => {
    if (switchingDemo) return;
    setSwitchingDemo(true);
    const nextRole = role === 'seller' ? 'buyer' : 'seller';
    await devLogin(nextRole);
    setSwitchingDemo(false);
    navigate(`/dashboard/${nextRole}`);
  };

  const handleExitDemo = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex h-dvh bg-surface-canvas overflow-hidden font-sans text-brand-dark">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-brand-navy/50 backdrop-blur-[2px] z-[90] lg:hidden overlay-backdrop"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Rail */}
      <aside
        style={{ transition: 'transform 260ms var(--ease-drawer)' }}
        className={`fixed lg:relative z-[100] h-full w-72 lg:w-64 shrink-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <DynamicSidebar onClose={() => setIsSidebarOpen(false)} />
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Isolated Demo Sandbox Banner — strictly hidden in production */}
        {isDemoMode && (
          <div className="bg-brand-navy text-white px-4 lg:px-8 py-2 border-b border-brand-mint/30 flex flex-wrap items-center justify-between gap-2 text-xs z-[70]">
            <div className="flex items-center gap-2">
              <FlaskConical className="size-3.5 text-brand-mint-bright shrink-0" />
              <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-brand-mint-bright">
                Demo Sandbox ({role})
              </span>
              <span className="hidden sm:inline text-slate-300">
                · Pre-seeded sandbox environment
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchSandbox}
                disabled={switchingDemo}
                className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/18 text-white font-semibold text-[11px] disabled:opacity-60"
              >
                <Repeat className="size-3 text-brand-mint-bright" />
                {switchingDemo ? 'Switching...' : `Switch to ${role === 'seller' ? 'Buyer' : 'Seller'}`}
              </button>
              <button
                type="button"
                onClick={handleExitDemo}
                className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-mint hover:bg-brand-mint-bright text-white font-semibold text-[11px]"
              >
                <LogOut className="size-3" />
                Exit Demo
              </button>
            </div>
          </div>
        )}

        <TopHeader
          onOpenPalette={() => setIsPaletteOpen(true)}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto ledger-scroll px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <div className="max-w-7xl mx-auto w-full pb-12">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
    </div>
  );
};

export default SharedDashboardLayout;
