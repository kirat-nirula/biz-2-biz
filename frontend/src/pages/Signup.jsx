import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  FileText,
  MapPin,
  ArrowRight,
  ShoppingBag,
  AlertCircle,
  FlaskConical,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

gsap.registerPlugin(useGSAP);

function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

export default function Signup() {
  const { signUp } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const [role, setRole] = useState('buyer');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [location, setLocation] = useState('Mumbai, Maharashtra');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const strength = getPasswordStrength(password);

  useGSAP(
    () => {
      gsap.from('.signup-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    },
    { scope: rootRef }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setSubmitting(true);
    const { error: authErr } = await signUp(email.trim(), password, {
      role,
      company_name: companyName.trim(),
      gst_number: gstNumber.trim(),
      location: location.trim(),
    });
    setSubmitting(false);

    if (authErr) {
      setError(authErr.message || 'Registration failed');
      return;
    }

    addToast?.('Production workspace created!', 'success');
    navigate(`/dashboard/${role}`);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen pt-20 pb-12 px-4 sm:px-6 flex items-center justify-center bg-gradient-to-br from-brand-sage-soft via-brand-light to-white bg-editorial-grid"
    >
      <div className="signup-reveal w-full max-w-5xl rounded-3xl overflow-hidden bg-white border border-brand-dark/12 shadow-[0_28px_70px_-20px_rgba(9,30,46,0.18)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel */}
        <div className="lg:col-span-5 bg-brand-navy bg-navy-grid text-white p-7 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-30 blur-3xl"
            style={{ background: 'radial-gradient(circle, #00c896 0%, transparent 70%)' }}
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-brand-mint-bright font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-mint-bright" />
              BUSINESS ONBOARDING
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-[2.1rem] leading-[1.1]">
              Create your verified B2B workspace.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Onboard as a Procurement Buyer or Industrial Manufacturer with full MongoDB persistence and GST invoice automation.
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-3 pt-6 border-t border-white/10 text-xs text-slate-300">
            {[
              'Zero commission on direct RFQ negotiations',
              'Instant GST-verified badge with valid GSTIN',
              'Dedicated role-based Seller & Buyer dashboards',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-brand-mint-bright shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10">
          <h2 className="signup-reveal font-display font-extrabold text-2xl text-brand-dark mb-1">
            Register your company
          </h2>
          <p className="signup-reveal text-sm text-brand-dark/60 mb-5">
            Choose your account type to configure your production dashboard.
          </p>

          {/* Role Selection Cards */}
          <div className="signup-reveal grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setRole('buyer')}
              className={`btn-tactile p-3.5 rounded-xl border text-left cursor-pointer ${
                role === 'buyer'
                  ? 'bg-brand-sage-soft border-brand-mint text-brand-dark ring-2 ring-brand-mint/20'
                  : 'bg-brand-light border-brand-dark/12 text-brand-dark/70 hover:bg-white'
              }`}
            >
              <ShoppingBag className={`w-4 h-4 mb-1.5 ${role === 'buyer' ? 'text-brand-mint-dark' : 'text-brand-dark/45'}`} />
              <div className="font-display font-bold text-sm">Buyer / EPC</div>
              <div className="text-[11px] opacity-70 mt-0.5">Source stock &amp; issue RFQs</div>
            </button>
            <button
              type="button"
              onClick={() => setRole('seller')}
              className={`btn-tactile p-3.5 rounded-xl border text-left cursor-pointer ${
                role === 'seller'
                  ? 'bg-brand-navy border-brand-navy text-white ring-2 ring-brand-navy/20'
                  : 'bg-brand-light border-brand-dark/12 text-brand-dark/70 hover:bg-white'
              }`}
            >
              <Building2 className={`w-4 h-4 mb-1.5 ${role === 'seller' ? 'text-brand-mint-bright' : 'text-brand-dark/45'}`} />
              <div className="font-display font-bold text-sm">Seller / OEM</div>
              <div className="text-[11px] opacity-75 mt-0.5">List SKUs &amp; fulfill orders</div>
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="signup-reveal grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                  Company Name
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Apex Industrial Pvt Ltd"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-light border border-brand-dark/14 text-sm text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                  GSTIN (Optional)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                    placeholder="27AAPFU0939F1ZV"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-light border border-brand-dark/14 text-sm font-mono text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="signup-reveal grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ops@company.com"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-light border border-brand-dark/14 text-sm text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                  City / Hub
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Pune, Maharashtra"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-light border border-brand-dark/14 text-sm text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="signup-reveal">
              <label className="block text-xs font-semibold text-brand-dark/80 mb-1.5">
                Password (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-brand-light border border-brand-dark/14 text-sm text-brand-dark focus:outline-none focus:border-brand-mint focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-brand-dark/45 hover:text-brand-dark cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        strength >= lvl
                          ? strength >= 3
                            ? 'bg-brand-mint'
                            : 'bg-amber-400'
                          : 'bg-brand-dark/10'
                      }`}
                    />
                  ))}
                  <span className="font-mono text-[10px] text-brand-dark/55 ml-1">
                    {strength <= 1 ? 'Weak' : strength === 2 ? 'Fair' : strength === 3 ? 'Good' : 'Strong'}
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="signup-reveal btn-tactile min-h-[48px] w-full py-3.5 rounded-xl bg-brand-mint hover:bg-brand-mint-dark text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_24px_-8px_rgba(0,179,134,0.45)] cursor-pointer disabled:opacity-60 mt-1"
            >
              {submitting ? 'Creating Workspace...' : 'Create Production Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="signup-reveal mt-6 pt-4 border-t border-brand-dark/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-brand-dark/65">
            <span>
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-brand-mint-dark hover:underline">
                Sign in
              </Link>
            </span>
            <Link to="/demo" className="inline-flex items-center gap-1 font-semibold text-brand-dark hover:text-brand-mint-dark">
              <FlaskConical className="w-3.5 h-3.5 text-brand-mint-dark" />
              Try Demo Sandbox →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
