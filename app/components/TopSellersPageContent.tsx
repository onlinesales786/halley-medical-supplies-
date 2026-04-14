"use client";

import React, { useState, useId } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getTopSellers, toAED, USD_TO_AED } from '../constants';
import { useCart } from '../context/CartContext';

// ─── Stars ──────────────────────────────────────────────────────────────────

const StarIcon: React.FC<{ fill: string; id: string }> = ({ fill, id }) => (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20">
    <defs>
      <linearGradient id={id}>
        <stop offset="50%" stopColor="#529AF9" />
        <stop offset="50%" stopColor="#DDD" />
      </linearGradient>
    </defs>
    <path fill={fill} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const Rating: React.FC<{ rating: number; reviews: number }> = ({ rating, reviews }) => {
  const baseId = useId();
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, index) => {
          const starValue = index + 1;
          const uid = `${baseId}-${index}`;
          let fill;
          if (starValue <= rating) fill = '#529AF9';
          else if (starValue - 0.5 <= rating) fill = `url(#${uid})`;
          else fill = '#DDD';
          return <StarIcon key={uid} fill={fill} id={uid} />;
        })}
      </div>
      <span className="text-[11px] font-medium" style={{ color: 'var(--c-text-muted)' }}>({reviews.toLocaleString()})</span>
    </div>
  );
};

// ─── Constants ───────────────────────────────────────────────────────────────

const MAX_PRICE_USD = 500;
const MAX_PRICE_AED = Math.round(MAX_PRICE_USD * USD_TO_AED);

// ─── Component ──────────────────────────────────────────────────────────────

const TopSellersPageContent: React.FC = () => {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [priceMaxAED, setPriceMaxAED] = useState(MAX_PRICE_AED);
  const [sortBy, setSortBy] = useState('Popularity');

  const allProducts = getTopSellers();

  let filtered = allProducts.filter((p) => {
    const priceAED = parseFloat(toAED(p.price));
    const categoryMatch = selectedCategory === 'All Categories' || p.category === selectedCategory;
    return categoryMatch && priceAED <= priceMaxAED;
  });

  if (sortBy === 'Price: Low to High') {
    filtered = [...filtered].sort((a, b) => parseFloat(toAED(a.price)) - parseFloat(toAED(b.price)));
  } else if (sortBy === 'Price: High to Low') {
    filtered = [...filtered].sort((a, b) => parseFloat(toAED(b.price)) - parseFloat(toAED(a.price)));
  } else if (sortBy === 'Newest Arrivals') {
    filtered = [...filtered].filter((p) => (p as any).isNew).concat(filtered.filter((p) => !(p as any).isNew));
  }

  const handleAddToCart = async (productId: number) => {
    await addItem(productId, 1);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1500);
  };

  const categories = ['All Categories', ...Array.from(new Set(allProducts.map((p) => p.category)))];
  const isFiltered = selectedCategory !== 'All Categories' || priceMaxAED < MAX_PRICE_AED || sortBy !== 'Popularity';

  return (
    <div style={{ background: 'var(--c-cream)' }}>

      {/* ── Hero Banner ─────────────────────────────────────────────── */}
      <section className="py-16 relative overflow-hidden" style={{ background: 'var(--c-navy)' }}>
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <p className="section-eyebrow mb-3">Trusted By 258k+ Professionals</p>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4"
            style={{ color: 'var(--c-cream)', fontFamily: 'var(--font-sora)' }}
          >
            Top Selling Products
          </h1>
          <p className="text-base max-w-2xl mx-auto" style={{ color: 'rgba(249,248,244,0.6)' }}>
            Discover the most popular and highly-rated medical supplies chosen by our customers.
          </p>
        </div>
      </section>

      {/* ── Grid with Sidebar ───────────────────────────────────────── */}
      <section className="py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-4 lg:gap-8">

            {/* Sidebar */}
            <aside className="lg:col-span-1 mb-8 lg:mb-0">
              <div
                className="rounded-2xl p-6 sticky top-28"
                style={{
                  background: '#fff',
                  border: '1px solid rgba(12,25,41,0.08)',
                  boxShadow: '0 2px 12px rgba(12,25,41,0.05)',
                }}
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}>
                    Filter &amp; Sort
                  </h3>
                  {isFiltered && (
                    <button
                      onClick={() => { setSelectedCategory('All Categories'); setPriceMaxAED(MAX_PRICE_AED); setSortBy('Popularity'); }}
                      className="text-xs font-semibold transition-colors"
                      style={{ color: 'var(--c-accent)' }}
                    >
                      Reset all
                    </button>
                  )}
                </div>

                {/* Category */}
                <div className="mb-5">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--c-text-muted)' }}>
                    Category
                  </h4>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150"
                        style={selectedCategory === cat
                          ? { background: 'var(--c-navy)', color: '#fff', fontFamily: 'var(--font-sora)' }
                          : { color: 'var(--c-text-muted)', background: 'transparent' }
                        }
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-5">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--c-text-muted)' }}>
                    Max Price
                  </h4>
                  <input
                    type="range"
                    min={0}
                    max={MAX_PRICE_AED}
                    step={10}
                    value={priceMaxAED}
                    onChange={(e) => setPriceMaxAED(Number(e.target.value))}
                    className="w-full"
                    style={{ accentColor: 'var(--c-accent)' }}
                  />
                  <div className="flex justify-between text-xs mt-1.5">
                    <span style={{ color: 'var(--c-text-muted)' }}>AED 0</span>
                    <span className="font-bold" style={{ color: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}>
                      AED {priceMaxAED.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--c-text-muted)' }}>
                    Sort By
                  </h4>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none"
                    style={{
                      borderColor: 'rgba(12,25,41,0.1)',
                      color: 'var(--c-text)',
                      background: 'var(--c-cream)',
                      fontFamily: 'var(--font-dm-sans)',
                    }}
                  >
                    <option>Popularity</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Newest Arrivals</option>
                  </select>
                </div>
              </div>
            </aside>

            {/* Product Grid */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm" style={{ color: 'var(--c-text-muted)' }}>
                  Showing{' '}
                  <span className="font-bold" style={{ color: 'var(--c-navy)' }}>{filtered.length}</span>
                  {' '}products
                </p>
              </div>

              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl bg-white">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--c-cream)' }}>
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ color: 'var(--c-slate)' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <p className="font-semibold mb-1" style={{ color: 'var(--c-text)' }}>No products match your filters</p>
                  <button
                    onClick={() => { setSelectedCategory('All Categories'); setPriceMaxAED(MAX_PRICE_AED); }}
                    className="mt-3 text-sm font-semibold"
                    style={{ color: 'var(--c-accent)' }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {filtered.map((product, index) => (
                    <div
                      key={product.id}
                      className="card-lift bg-white rounded-2xl overflow-hidden flex flex-col"
                      style={{ border: '1px solid rgba(12,25,41,0.07)' }}
                    >
                      <Link href={`/products/${product.id}`} className="block relative">
                        <div className="h-48 flex items-center justify-center p-4" style={{ background: 'var(--c-cream)' }}>
                          <Image
                            src={product.image}
                            alt={product.name}
                            width={200}
                            height={200}
                            className="max-h-full object-contain transition-transform duration-300 hover:scale-105"
                            unoptimized
                          />
                        </div>
                        {/* Rank badge */}
                        <span
                          className="absolute top-3 left-3 text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center"
                          style={{
                            background: index < 3 ? 'var(--c-accent)' : 'var(--c-navy)',
                            color: '#fff',
                            fontFamily: 'var(--font-sora)',
                          }}
                        >
                          {index + 1}
                        </span>
                      </Link>

                      <div className="flex flex-col flex-1 p-4">
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider mb-1.5"
                          style={{ color: 'var(--c-accent)' }}
                        >
                          {product.category}
                        </span>
                        <Link href={`/products/${product.id}`}>
                          <h3
                            className="text-sm font-medium leading-snug mb-2 line-clamp-2 hover:opacity-80 transition-opacity"
                            style={{ color: 'var(--c-text)' }}
                          >
                            {product.name}
                          </h3>
                        </Link>
                        {product.rating && product.reviews && (
                          <Rating rating={product.rating} reviews={product.reviews} />
                        )}
                        <div className="mt-auto pt-3">
                          <p
                            className="text-base font-extrabold mb-3"
                            style={{ color: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}
                          >
                            AED {toAED(product.price)}
                          </p>
                          <button
                            onClick={() => handleAddToCart(product.id)}
                            className="w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200"
                            style={addedId === product.id
                              ? { background: '#16a34a', color: '#fff' }
                              : { background: 'var(--c-navy)', color: '#fff', fontFamily: 'var(--font-sora)' }
                            }
                            onMouseEnter={e => { if (addedId !== product.id) (e.target as HTMLButtonElement).style.background = 'var(--c-accent)'; }}
                            onMouseLeave={e => { if (addedId !== product.id) (e.target as HTMLButtonElement).style.background = 'var(--c-navy)'; }}
                          >
                            {addedId === product.id ? '✓ Added!' : 'Add to Cart'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TopSellersPageContent;
