import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  FlaskConical,
  KeyRound,
  Database,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

gsap.registerPlugin(useGSAP);

export default function Login() {
  const { signIn } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useGSAP(
    () => {
      gsap.from('.auth-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    },
    { scope: rootRef }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const { data, error: authErr } = await signIn(email.trim(), password);
    setSubmitting(false);

    if (authErr) {
      setError(authErr.message || 'Invalid email or password');
      return;
    }

    const role = data?.user?.user_metadata?.role === 'seller' ? 'seller' : 'buyer';
    addToast?.('Signed in securely', 'success');
    navigate(`/dashboard/${role}`);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen pt-20 pb-12 px-4 sm:px-6 flex items-center justify-center bg-gradient-to-br from-brand-sage-soft via-brand-light to-white bg-editorial-grid"
    >
      <div className="auth-reveal w-full max-w-5xl rounded-3xl overflow-hidden bg-white border border-brand-dark/12 shadow-[0_28px_70px_-20px_rgba(9,30,46,0.18)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Architectural Midnight Panel */}
        <div className="lg:col-span-5 bg-brand-navy bg-navy-grid text-white p-7 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full opacity-35 blur-3xl"
            style={{ background: 'radial-gradient(circle, #00c896 0%, transparent 70%)' }}
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-brand-mint-bright font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-mint-bright" />
              PRODUCTION ACCESS
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-[2.1rem] leading-[1.1]">
              Sign in to BIZ 2 BIZ Trade OS.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Access your verified procurement pipeline, active RFQs, supplier catalog, and GST-compliant bulk orders.
            </p>
          </div>

          <div className="relative z-10 mt-8 lg:mt-12 space-y-3 pt-6 border-t border-white/10">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <KeyRound className="w-4 h-4 text-brand-mint-bright shrink-0" />
              <span>HttpOnly JWT cookies + refresh token rotation</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-brand-mint-bright shrink-0" />
              <span>bcrypt 12-round password encryption</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <Database className="w-4 h-4 text-brand-mint-bright shrink-0" />
              <span>Real-time MongoDB Atlas cluster sync</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="auth-reveal mb-7">
              <h2 className="font-display font-extrabold text-2xl text-brand-dark">
                Welcome back
              </h2>
              <p className="text-sm text-brand-dark/60 mt-1">
                Enter your business credentials to open your workspace.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="auth-reveal">
                <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full min-h-[46px] pl-10 pr-4 py-3 rounded-xl bg-brand-light border border-brand-dark/14 text-sm text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white focus:ring-2 focus:ring-brand-mint/20 transition-all"
                  />
                </div>
              </div>

              <div className="auth-reveal">
                <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full min-h-[46px] pl-10 pr-11 py-3 rounded-xl bg-brand-light border border-brand-dark/14 text-sm text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white focus:ring-2 focus:ring-brand-mint/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-brand-dark/45 hover:text-brand-dark cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="auth-reveal btn-tactile min-h-[48px] w-full py-3.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_24px_-8px_rgba(0,179,134,0.45)] cursor-pointer disabled:opacity-60 mt-2"
              >
                {submitting ? 'Authenticating...' : 'Sign In to Workspace'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="auth-reveal mt-6 text-center text-xs text-brand-dark/65">
              Don&apos;t have a business account?{' '}
              <Link to="/signup" className="font-semibold text-brand-mint-dark hover:underline">
                Register your company
              </Link>
            </p>
          </div>

          {/* Cleanly Separated Demo Sandbox Pointer */}
          <div className="auth-reveal mt-8 pt-5 border-t border-brand-dark/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-brand-dark/65">
              <FlaskConical className="w-4 h-4 text-brand-mint-dark shrink-0" />
              <span>Want to explore without an account?</span>
            </div>
            <Link
              to="/demo"
              className="btn-tactile inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-sage-soft hover:bg-brand-sage text-brand-mint-dark font-mono text-[11px] font-semibold uppercase tracking-wider"
            >
              Open Demo Sandbox
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
