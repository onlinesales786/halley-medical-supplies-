'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

// ─── Icons ────────────────────────────────────────────────────────────────────

const MailIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const LockIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const EyeIcon = ({ off }: { off?: boolean }) =>
  off ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

const SpinnerIcon = () => (
  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

const ArrowLeft = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

// ─── Trust items shown on the left panel ─────────────────────────────────────

const TRUST = [
  { icon: '🏥', text: '258,000+ healthcare professionals' },
  { icon: '✓', text: 'ISO certified products' },
  { icon: '🚚', text: 'Free next-day delivery over AED 367' },
  { icon: '🔒', text: '256-bit TLS · UAE regulated' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setIsLoading(false);

    if (result?.error) {
      setError('Invalid email or password. Please try again.');
    } else {
      router.push('/');
      router.refresh();
    }
  };

  return (
    <>
      <style>{`
        @keyframes float-img {
          0%, 100% { transform: translateY(0px) rotate(-1deg); }
          50%       { transform: translateY(-16px) rotate(2deg); }
        }
        .img-float { animation: float-img 6s ease-in-out infinite; }
        @keyframes reveal-up {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .reveal { animation: reveal-up 0.55s ease-out both; }
      `}</style>

      <div className="flex min-h-screen w-full overflow-hidden">

        {/* ── LEFT PANEL ─────────────────────────────────────────────────── */}
        <div
          className="hidden lg:flex lg:w-[52%] xl:w-1/2 relative flex-col justify-between overflow-hidden"
          style={{ background: '#0C1929' }}
        >
          {/* Dot-grid texture */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(37,99,235,0.18) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
            }}
          />

          {/* Blue radial glow center-right */}
          <div
            className="absolute top-1/2 right-0 -translate-y-1/2 pointer-events-none"
            style={{
              width: '500px', height: '500px',
              background: 'radial-gradient(ellipse at right, rgba(37,99,235,0.2) 0%, transparent 65%)',
            }}
          />

          {/* Top: Logo */}
          <div className="relative z-10 px-10 pt-10">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center relative overflow-hidden shadow-lg"
                style={{ background: 'var(--c-brand)' }}
              >
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 60%)' }} />
                <span className="relative text-[10px] font-black text-white tracking-tight" style={{ fontFamily: 'var(--font-jakarta)' }}>HMS</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-extrabold text-white" style={{ fontFamily: 'var(--font-jakarta)' }}>Halley</span>
                <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'rgba(96,165,250,0.8)', fontFamily: 'var(--font-jakarta)' }}>Medical Supplies</span>
              </div>
            </Link>
          </div>

          {/* Center: Headline + product image */}
          <div className="relative z-10 flex flex-col items-center justify-center flex-1 px-10 py-8">
            <div className="text-center mb-8">
              <p
                className="text-[10px] font-bold tracking-[0.2em] uppercase mb-3"
                style={{ color: 'rgba(96,165,250,0.65)', fontFamily: 'var(--font-jakarta)' }}
              >
                Premium Medical Supplies
              </p>
              <h2
                className="font-extrabold leading-[1.08] text-white"
                style={{ fontFamily: 'var(--font-jakarta)', fontSize: 'clamp(1.8rem, 2.8vw, 2.8rem)' }}
              >
                Trusted by<br />
                <span style={{ color: '#60A5FA' }}>258,000+</span><br />
                Professionals
              </h2>
            </div>

            {/* Product image */}
            <div className="relative img-float">
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse, rgba(37,99,235,0.28) 0%, transparent 65%)',
                  transform: 'scale(1.4)',
                }}
              />
              <img
                src="/Adobe Express - file (6).png"
                alt="Medical Gloves"
                className="relative z-10 w-56 xl:w-72 h-auto object-contain"
                style={{ filter: 'drop-shadow(0 24px 48px rgba(37,99,235,0.35))' }}
              />
            </div>
          </div>

          {/* Bottom: Trust list */}
          <div className="relative z-10 px-10 pb-10">
            <div
              className="rounded-2xl p-5 space-y-3"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              {TRUST.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-base w-6 text-center flex-shrink-0">{item.icon}</span>
                  <span className="text-sm" style={{ color: 'rgba(255,255,255,0.55)', fontFamily: 'var(--font-nunito)' }}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ─────────────────────────────────────────────────── */}
        <div
          className="flex w-full lg:w-[48%] xl:w-1/2 flex-col items-center justify-center px-6 sm:px-10 py-12 relative"
          style={{ background: '#fff' }}
        >
          {/* Subtle left accent line (lg+) */}
          <div
            className="hidden lg:block absolute left-0 top-0 bottom-0 w-0.5"
            style={{ background: 'linear-gradient(to bottom, transparent 0%, rgba(37,99,235,0.25) 30%, rgba(37,99,235,0.25) 70%, transparent 100%)' }}
          />

          {/* Back link */}
          <div className="w-full max-w-[420px] mb-8 reveal" style={{ animationDelay: '0s' }}>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold transition-colors"
              style={{ color: '#94A3B8' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--c-brand)')}
              onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
            >
              <ArrowLeft />
              Back to store
            </Link>
          </div>

          {/* Mobile logo */}
          <div className="lg:hidden w-full max-w-[420px] mb-8 reveal" style={{ animationDelay: '0.05s' }}>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--c-brand)' }}>
                <span className="text-[10px] font-black text-white tracking-tight" style={{ fontFamily: 'var(--font-jakarta)' }}>HMS</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-extrabold" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Halley</span>
                <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--c-brand)', fontFamily: 'var(--font-jakarta)' }}>Medical Supplies</span>
              </div>
            </Link>
          </div>

          {/* Heading */}
          <div className="w-full max-w-[420px] mb-8 reveal" style={{ animationDelay: '0.08s' }}>
            <h1
              className="text-2xl sm:text-3xl font-extrabold mb-1.5"
              style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}
            >
              Welcome back
            </h1>
            <p className="text-sm" style={{ color: '#64748B', fontFamily: 'var(--font-nunito)' }}>
              Sign in to your Halley Medical account
            </p>
          </div>

          {/* Form */}
          <div className="w-full max-w-[420px] reveal" style={{ animationDelay: '0.14s' }}>
            {error && (
              <div
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium mb-5"
                style={{
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#DC2626',
                  fontFamily: 'var(--font-nunito)',
                }}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  className="block text-xs font-bold uppercase tracking-wider mb-1.5"
                  style={{ color: '#475569', fontFamily: 'var(--font-jakarta)' }}
                >
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none" style={{ color: '#94A3B8' }}>
                    <MailIcon />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 text-sm rounded-xl transition-all placeholder-slate-400 outline-none"
                    style={{
                      background: '#F8FAFC',
                      border: '1.5px solid #E2E8F0',
                      color: '#0F172A',
                      fontFamily: 'var(--font-nunito)',
                    }}
                    onFocus={e => {
                      e.target.style.border = `1.5px solid var(--c-brand)`;
                      e.target.style.background = '#fff';
                      e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)';
                    }}
                    onBlur={e => {
                      e.target.style.border = '1.5px solid #E2E8F0';
                      e.target.style.background = '#F8FAFC';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: '#475569', fontFamily: 'var(--font-jakarta)' }}
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold transition-colors"
                    style={{ color: 'var(--c-brand)' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--c-brand-dark)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--c-brand)')}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none" style={{ color: '#94A3B8' }}>
                    <LockIcon />
                  </span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-11 py-3 text-sm rounded-xl transition-all placeholder-slate-400 outline-none"
                    style={{
                      background: '#F8FAFC',
                      border: '1.5px solid #E2E8F0',
                      color: '#0F172A',
                      fontFamily: 'var(--font-nunito)',
                    }}
                    onFocus={e => {
                      e.target.style.border = '1.5px solid var(--c-brand)';
                      e.target.style.background = '#fff';
                      e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)';
                    }}
                    onBlur={e => {
                      e.target.style.border = '1.5px solid #E2E8F0';
                      e.target.style.background = '#F8FAFC';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center transition-colors"
                    style={{ color: '#94A3B8' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--c-brand)')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
                  >
                    <EyeIcon off={showPw} />
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 text-sm font-bold rounded-xl transition-all duration-200"
                style={{
                  background: isLoading ? 'rgba(37,99,235,0.5)' : 'var(--c-brand)',
                  color: '#fff',
                  fontFamily: 'var(--font-jakarta)',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  boxShadow: isLoading ? 'none' : '0 4px 16px rgba(37,99,235,0.3)',
                }}
                onMouseEnter={e => {
                  if (!isLoading) {
                    (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-dark)';
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(37,99,235,0.4)';
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isLoading) {
                    (e.currentTarget as HTMLElement).style.background = 'var(--c-brand)';
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(37,99,235,0.3)';
                    (e.currentTarget as HTMLElement).style.transform = 'none';
                  }
                }}
              >
                {isLoading ? (
                  <><SpinnerIcon />Signing in...</>
                ) : (
                  <>
                    Sign In
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px" style={{ background: '#E2E8F0' }} />
              <span className="text-xs font-medium" style={{ color: '#94A3B8', fontFamily: 'var(--font-nunito)' }}>or</span>
              <div className="flex-1 h-px" style={{ background: '#E2E8F0' }} />
            </div>

            {/* Register link */}
            <p
              className="text-sm text-center"
              style={{ color: '#64748B', fontFamily: 'var(--font-nunito)' }}
            >
              Don&apos;t have an account?{' '}
              <Link
                href="/register"
                className="font-bold transition-colors"
                style={{ color: 'var(--c-brand)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--c-brand-dark)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--c-brand)')}
              >
                Create one now
              </Link>
            </p>
          </div>

          {/* Footer note */}
          <p
            className="absolute bottom-5 text-xs text-center w-full px-6 reveal"
            style={{ color: '#CBD5E1', fontFamily: 'var(--font-nunito)', animationDelay: '0.3s' }}
          >
            Secured with 256-bit TLS · ISO 27001 certified · UAE regulated
          </p>
        </div>
      </div>
    </>
  );
}
