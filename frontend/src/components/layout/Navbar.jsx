import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, LayoutDashboard, FlaskConical } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHome = location.pathname === '/';
  const dashboardPath = profile?.role === 'seller' ? '/dashboard/seller' : '/dashboard/buyer';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,box-shadow,border-color] duration-200 ${
        scrolled
          ? 'bg-white/88 backdrop-blur-xl border-b border-brand-dark/8 shadow-[0_6px_24px_-12px_rgba(9,30,46,0.12)]'
          : isHome
            ? 'bg-transparent border-b border-transparent'
            : 'bg-white/92 backdrop-blur-xl border-b border-brand-dark/8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-18 flex items-center justify-between">
        {/* Brand Emblem */}
        <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
          <div className="w-9 h-9 rounded-full bg-brand-navy flex items-center justify-center relative overflow-hidden shadow-sm">
            <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
              {[7, 11, 15, 19, 23, 27].map((y, idx) => (
                <rect
                  key={y}
                  x={idx === 0 || idx === 5 ? 9 : idx === 1 || idx === 4 ? 5 : 3}
                  y={y}
                  width={idx === 0 || idx === 5 ? 18 : idx === 1 || idx === 4 ? 26 : 30}
                  height="2.2"
                  rx="1.1"
                  fill={idx % 2 === 0 ? '#00c896' : '#d3ebe3'}
                />
              ))}
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-brand-dark">
              BIZ 2 BIZ
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-dark/55 mt-0.5">
              TRADE OS
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-brand-dark/75">
          <a href="/#capabilities" className="hover:text-brand-dark transition-colors duration-150">
            Platform
          </a>
          <a href="/#how-it-works" className="hover:text-brand-dark transition-colors duration-150">
            How It Works
          </a>
          <a href="/#metrics" className="hover:text-brand-dark transition-colors duration-150">
            Network
          </a>
          <Link to="/demo" className="inline-flex items-center gap-1.5 text-brand-mint-dark font-semibold hover:text-brand-dark transition-colors">
            <FlaskConical className="w-3.5 h-3.5" />
            Demo Sandbox
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <button
              onClick={() => navigate(dashboardPath)}
              className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-mint text-white text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(0,179,134,0.45)] hover:bg-brand-mint-dark cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="btn-tactile px-4 py-2 text-sm font-semibold text-brand-dark/80 hover:text-brand-dark transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="btn-tactile inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-mint text-white text-xs font-mono font-semibold uppercase tracking-[0.08em] shadow-[0_10px_24px_-8px_rgba(0,179,134,0.45)] hover:bg-brand-mint-dark"
              >
                Get Started
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-brand-dark hover:bg-brand-dark/5"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-brand-dark/10 px-5 py-5 space-y-4 shadow-xl">
          <div className="flex flex-col gap-3 text-sm font-semibold text-brand-dark/80">
            <a href="/#capabilities" onClick={() => setMobileOpen(false)} className="py-1">Platform</a>
            <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="py-1">How It Works</a>
            <a href="/#metrics" onClick={() => setMobileOpen(false)} className="py-1">Network</a>
            <Link to="/demo" onClick={() => setMobileOpen(false)} className="py-1 text-brand-mint-dark inline-flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              Interactive Demo Sandbox
            </Link>
          </div>
          <div className="pt-3 border-t border-brand-dark/10 flex flex-col gap-2.5">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="btn-tactile min-h-[46px] flex items-center justify-center w-full rounded-xl bg-brand-mint text-white font-semibold text-sm"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-tactile min-h-[46px] flex items-center justify-center w-full rounded-xl border border-brand-dark/15 text-brand-dark font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-tactile min-h-[46px] flex items-center justify-center w-full rounded-xl bg-brand-mint text-white font-semibold text-sm"
                >
                  Register Business
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
