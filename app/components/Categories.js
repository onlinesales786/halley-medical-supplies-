'use client';

import React from 'react';
import Link from 'next/link';
import { CATEGORIES as FALLBACK_CATEGORIES } from '../constants';

const CategoryCard = ({ category, index }) => {
  const slug = category.name.toLowerCase().replace(/\s+/g, '-');

  return (
    <div
      className="group relative rounded-3xl overflow-hidden cursor-pointer card-lift"
      style={{
        background: '#fff',
        border: '1.5px solid var(--c-border-light)',
        boxShadow: 'var(--shadow-card)',
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* Image */}
      <div className="relative h-64 overflow-hidden" style={{ background: 'var(--c-brand-pale)' }}>
        <img
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-108"
          style={{ transform: 'scale(1)', transition: 'transform 700ms ease-in-out' }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          src={category.image}
          alt={category.name}
        />
        {/* Blue overlay gradient — lighter, more airy */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: 'linear-gradient(to top, rgba(37,99,235,0.75) 0%, rgba(37,99,235,0.2) 55%, transparent 100%)',
          }}
        />

        {/* Featured badge */}
        {category.highlighted && (
          <div
            className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
            style={{ background: 'rgba(255,255,255,0.92)', color: 'var(--c-brand)', backdropFilter: 'blur(8px)' }}
          >
            Featured
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-5">
        <h3
          className="text-lg font-extrabold mb-1.5 tracking-tight"
          style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}
        >
          {category.name}
        </h3>

        {/* Sub-items preview */}
        <ul className="space-y-1 mb-4">
          {(category.items || []).slice(0, 2).map((item, i) => (
            <li key={i} className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--c-text-muted)' }}>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--c-brand-mid)' }} />
              {item}
            </li>
          ))}
        </ul>

        <Link
          href={`/category/${slug}`}
          className="inline-flex items-center gap-2 text-xs font-bold transition-all duration-200 rounded-full px-4 py-2"
          style={{
            color: 'var(--c-brand)',
            background: 'var(--c-brand-pale)',
            border: '1px solid var(--c-border-light)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--c-brand)';
            e.currentTarget.style.color = '#fff';
            e.currentTarget.style.borderColor = 'var(--c-brand)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'var(--c-brand-pale)';
            e.currentTarget.style.color = 'var(--c-brand)';
            e.currentTarget.style.borderColor = 'var(--c-border-light)';
          }}
        >
          Explore
          <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </div>
  );
};

const Categories = ({ dbCategories }) => {
  const categoriesToDisplay = dbCategories && dbCategories.length > 0 ? dbCategories : FALLBACK_CATEGORIES;

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: '#fff' }}>
      {/* Soft background tint */}
      <div className="absolute inset-0 dot-grid opacity-[0.12] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="mb-4">
              <span className="section-eyebrow">Our Specialties</span>
            </div>
            <h2
              className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight"
              style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}
            >
              Medical Grade{' '}
              <span style={{ color: 'var(--c-brand)' }}>Solutions</span>
              <br />
              For Every Department
            </h2>
          </div>
          <p
            className="text-lg max-w-sm leading-relaxed mb-2"
            style={{ color: 'var(--c-text-muted)', fontFamily: 'var(--font-nunito)' }}
          >
            Specialized equipment and everyday clinical essentials, engineered for performance and reliability.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categoriesToDisplay.map((category, i) => (
            <CategoryCard key={category.name || category.id} category={category} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
