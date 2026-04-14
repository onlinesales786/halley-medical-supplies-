import React from 'react';
import Link from 'next/link';

const Logo: React.FC = () => {
  return (
    <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0" aria-label="Halley Medical Supplies Home">
      {/* HMS Monogram — brand blue */}
      <div
        className="relative flex items-center justify-center w-9 h-9 rounded-xl overflow-hidden shadow-sm transition-all duration-200 group-hover:shadow-md"
        style={{
          background: 'var(--c-brand)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%)' }}
        />
        <span
          className="relative text-[11px] font-black tracking-tight text-white"
          style={{ fontFamily: 'var(--font-jakarta)', letterSpacing: '-0.01em' }}
        >
          HMS
        </span>
        {/* Subtle corner accent */}
        <div
          className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-tl-lg"
          style={{ background: 'rgba(255,255,255,0.25)' }}
        />
      </div>

      {/* Brand wordmark */}
      <div className="flex flex-col justify-center leading-none">
        <span
          className="text-sm sm:text-[15px] font-extrabold tracking-tight transition-colors duration-150"
          style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}
        >
          Halley
        </span>
        <span
          className="text-[9px] sm:text-[10px] font-bold tracking-widest uppercase mt-0.5 transition-colors duration-150"
          style={{ color: 'var(--c-brand)', fontFamily: 'var(--font-jakarta)' }}
        >
          Medical Supplies
        </span>
      </div>
    </Link>
  );
};

export default Logo;
