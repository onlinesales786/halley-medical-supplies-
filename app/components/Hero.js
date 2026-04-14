'use client';

import React from 'react';
import Link from 'next/link';

const Hero = () => {
  return (
    <section
      className="relative w-full overflow-hidden gradient-hero"
      style={{ minHeight: '640px' }}
    >
      {/* Soft blob decorations */}
      <div
        className="absolute top-[-120px] right-[-80px] w-[600px] h-[600px] rounded-full pointer-events-none animate-blob"
        style={{ background: 'radial-gradient(circle, rgba(147,197,253,0.35) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-[-100px] left-[-60px] w-[500px] h-[500px] rounded-full pointer-events-none animate-blob delay-400"
        style={{ background: 'radial-gradient(circle, rgba(191,219,254,0.3) 0%, transparent 70%)' }}
      />
      {/* Subtle dot grid */}
      <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid md:grid-cols-2 gap-10 items-center min-h-[640px] py-20 md:py-0">

          {/* Left Column */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left order-2 md:order-1 animate-fade-in-up">

            {/* Pill badge */}
            <div
              className="inline-flex items-center gap-2 px-4 py-2 mb-7 rounded-full text-xs font-bold tracking-wide border"
              style={{
                background: 'rgba(219,234,254,0.8)',
                borderColor: 'rgba(147,197,253,0.6)',
                color: '#1D4ED8',
                backdropFilter: 'blur(10px)',
              }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#60A5FA' }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#2563EB' }} />
              </span>
              Premium Medical Supplies
            </div>

            {/* Heading */}
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.07] mb-6"
              style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}
            >
              Healthcare You{' '}
              <span
                className="relative inline-block"
                style={{ color: 'var(--c-brand)' }}
              >
                Can Trust
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 200 10"
                  fill="none"
                  preserveAspectRatio="none"
                  style={{ height: '8px' }}
                >
                  <path d="M0 8 Q50 0 100 5 Q150 10 200 3" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" fill="none"/>
                </svg>
              </span>
              {' '}Delivered.
            </h1>

            <p
              className="text-base sm:text-lg max-w-lg mb-10 leading-relaxed"
              style={{ color: 'var(--c-text-muted)', fontFamily: 'var(--font-nunito)' }}
            >
              Trusted by healthcare professionals worldwide. Premium-grade medical supplies engineered for safety, comfort, and clinical reliability.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
              <Link href="/products" className="btn-primary text-base">
                Shop Collection
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <Link href="/about" className="btn-outline text-base">
                Our Story
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <div
                    key={i}
                    className="w-9 h-9 rounded-full overflow-hidden border-2"
                    style={{ borderColor: 'var(--c-bg)' }}
                  >
                    <img src={`https://i.pravatar.cc/100?img=${i+20}`} alt="user" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 mb-0.5">
                  {[1,2,3,4,5].map(i => (
                    <svg key={i} className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="#F59E0B">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-xs font-semibold" style={{ color: 'var(--c-text-muted)' }}>Trusted by 250k+ clinics</span>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex justify-center items-center order-1 md:order-2 relative">
            {/* Glowing backdrop */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(37,99,235,0.12) 0%, transparent 70%)',
                transform: 'scale(1.2)',
              }}
            />

            {/* Product image wrapper */}
            <div className="relative animate-float">
              <img
                src="/Adobe Express - file (6).png"
                alt="Medical Gloves"
                className="max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg w-full h-auto object-contain relative z-10"
                style={{ filter: 'drop-shadow(0 30px 60px rgba(37,99,235,0.22))' }}
              />

              {/* Floating badge — ISO Certified */}
              <div
                className="absolute -top-2 -right-2 sm:-right-6 p-3.5 rounded-2xl z-20 animate-pulse-accent"
                style={{
                  background: 'rgba(255,255,255,0.92)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(219,234,254,0.9)',
                  boxShadow: '0 8px 32px rgba(37,99,235,0.14)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: 'var(--c-brand-light)', color: 'var(--c-brand)' }}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-extrabold" style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}>ISO Certified</div>
                    <div className="text-[10px] font-medium" style={{ color: 'var(--c-text-muted)' }}>Medical Grade</div>
                  </div>
                </div>
              </div>

              {/* Floating badge — Free Delivery */}
              <div
                className="absolute -bottom-2 -left-2 sm:-left-6 p-3 rounded-2xl z-20"
                style={{
                  background: 'rgba(255,255,255,0.92)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(219,234,254,0.9)',
                  boxShadow: '0 8px 32px rgba(37,99,235,0.14)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: '#EFF6FF', color: '#2563EB' }}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-extrabold" style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}>Free Delivery</div>
                    <div className="text-[10px] font-medium" style={{ color: 'var(--c-text-muted)' }}>Over AED 367</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom wave separator */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none pointer-events-none" style={{ height: '48px' }}>
        <svg viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" preserveAspectRatio="none">
          <path d="M0 48 L0 32 Q360 0 720 24 Q1080 48 1440 16 L1440 48 Z" fill="white"/>
        </svg>
      </div>
    </section>
  );
};

export default Hero;
