"use client";

import React, { useState, useRef, useEffect, useId } from 'react';
import Link from 'next/link';
import { getLatestProducts, toAED } from '../constants';
import { useCart } from '../context/CartContext';

// ─── Star Rating ────────────────────────────────────────────────────────────

const StarIcon: React.FC<{ fill: string; id: string }> = ({ fill, id }) => (
  <svg className="w-3 h-3" viewBox="0 0 20 20">
    <defs>
      <linearGradient id={id}>
        <stop offset="50%" stopColor="#529AF9" />
        <stop offset="50%" stopColor="#e2e8f0" />
      </linearGradient>
    </defs>
    <path fill={fill} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const Rating: React.FC<{ rating: number; reviews: number }> = ({ rating, reviews }) => {
  const baseId = useId();
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, index) => {
          const starValue = index + 1;
          const uid = `${baseId}-${index}`;
          let fill;
          if (starValue <= rating) fill = '#529AF9';
          else if (starValue - 0.5 <= rating) fill = `url(#${uid})`;
          else fill = '#e2e8f0';
          return <StarIcon key={uid} fill={fill} id={uid} />;
        })}
      </div>
      <span className="text-[10px] font-bold text-gray-400">({reviews.toLocaleString()})</span>
    </div>
  );
};

// ─── Scroll Arrows ──────────────────────────────────────────────────────────

const ChevronLeft = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);
const ChevronRight = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

// ─── Component ──────────────────────────────────────────────────────────────

interface LatestProductsProps {
  dbProducts?: any[];
}

const LatestProducts: React.FC<LatestProductsProps> = ({ dbProducts }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = useState({ left: false, right: true });
  const [addedId, setAddedId] = useState<number | null>(null);
  const { addItem, openCart } = useCart();

  const checkScrollability = (el: HTMLDivElement | null) => {
    if (!el) return;
    setIsScrollable({
      left: el.scrollLeft > 0,
      right: el.scrollWidth > el.clientWidth && Math.ceil(el.scrollLeft) < el.scrollWidth - el.clientWidth,
    });
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    checkScrollability(el);
    const handle = () => checkScrollability(el);
    el.addEventListener('scroll', handle, { passive: true });
    window.addEventListener('resize', handle, { passive: true });
    return () => { el.removeEventListener('scroll', handle); window.removeEventListener('resize', handle); };
  }, []);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({
      left: dir === 'left' ? -scrollContainerRef.current.clientWidth * 0.75 : scrollContainerRef.current.clientWidth * 0.75,
      behavior: 'smooth',
    });
  };

  const handleAddToCart = async (productId: number) => {
    await addItem(productId, 1);
    setAddedId(productId);
    openCart();
    setTimeout(() => setAddedId(null), 1500);
  };

  const products = dbProducts || [];

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: 'var(--c-bg)' }}>
      {/* Background decoration */}
      <div className="absolute inset-0 dot-grid opacity-[0.12] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div className="animate-fade-in-up">
            <div className="mb-3">
              <span className="section-eyebrow">Fresh Inventory</span>
            </div>
            <h2
              className="text-3xl sm:text-4xl font-extrabold tracking-tight"
              style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}
            >
              New <span style={{ color: 'var(--c-brand)' }}>Arrivals</span>
            </h2>
          </div>
          <Link
            href="/new-arrivals"
            className="group flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-full transition-all duration-300"
            style={{
              color: 'var(--c-brand)',
              background: 'var(--c-brand-pale)',
              border: '1px solid var(--c-border-light)',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = 'var(--c-brand)';
              (e.currentTarget as HTMLElement).style.color = '#fff';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)';
              (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)';
            }}
          >
            See What's New
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        {/* Carousel Container */}
        <div className="relative group/carousel">
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto gap-6 pb-6 -mb-6 scrollbar-hide"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="group/card flex-shrink-0 w-[240px] rounded-3xl overflow-hidden flex flex-col transition-all duration-500"
              style={{
                background: '#fff',
                border: '1.5px solid var(--c-border-light)',
                boxShadow: 'var(--shadow-card)',
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-hover)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--shadow-card)')}
              >
                {/* Image Area */}
                <Link href={`/products/${product.id}`} className="block relative aspect-[4/5] overflow-hidden" style={{ background: 'var(--c-brand-pale)' }}>
                  <div className="absolute inset-0 flex items-center justify-center p-6">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain transition-transform duration-700 group-hover/card:scale-110"
                    />
                  </div>
                  {/* Badge */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                     <span
                       className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest"
                       style={{ background: 'var(--c-brand)', color: '#fff' }}
                     >
                        Just In
                     </span>
                  </div>
                </Link>

                {/* Info Area */}
                <div className="flex flex-col flex-1 p-5">
                  <div className="mb-2">
                     {product.rating && product.reviews && (
                       <Rating rating={product.rating} reviews={product.reviews} />
                     )}
                  </div>
                  <Link href={`/products/${product.id}`}>
                    <h3 className="text-sm font-bold text-blue-950 line-clamp-2 mb-4 group-hover/card:text-blue-500 transition-colors leading-tight">
                      {product.name}
                    </h3>
                  </Link>
                  
                  <div className="mt-auto">
                    <div className="flex items-center justify-between gap-2">
                       <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Price</p>
                          <p className="text-lg font-extrabold text-blue-900" style={{ fontFamily: 'var(--font-sora)' }}>
                            AED {toAED(product.price)}
                          </p>
                       </div>
                       <button
                         onClick={() => handleAddToCart(product.id)}
                         className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                           addedId === product.id 
                           ? 'bg-green-500 text-white scale-90' 
                           : 'bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white'
                         }`}
                       >
                         {addedId === product.id ? (
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                             <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                           </svg>
                         ) : (
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                             <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                           </svg>
                         )}
                       </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Nav Controls */}
          {isScrollable.left && (
            <button
              onClick={() => scroll('left')}
              className="absolute top-1/2 -translate-y-1/2 -left-4 z-20 w-12 h-12 rounded-2xl bg-white shadow-xl flex items-center justify-center text-blue-950 transition-all opacity-0 group-hover/carousel:opacity-100 hover:scale-110 active:scale-95 border border-gray-100"
            >
              <ChevronLeft />
            </button>
          )}
          {isScrollable.right && (
            <button
              onClick={() => scroll('right')}
              className="absolute top-1/2 -translate-y-1/2 -right-4 z-20 w-12 h-12 rounded-2xl bg-white shadow-xl flex items-center justify-center text-blue-950 transition-all opacity-0 group-hover/carousel:opacity-100 hover:scale-110 active:scale-95 border border-gray-100"
            >
              <ChevronRight />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default LatestProducts;
