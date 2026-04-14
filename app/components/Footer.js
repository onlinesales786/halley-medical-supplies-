'use client';

import React from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { FOOTER_LINKS } from '../constants';

const socialLinks = [
  {
    brandName: 'Twitter / X',
    href: 'https://twitter.com',
    path: 'M22.46,6C21.69,6.35 20.86,6.58 20,6.69C20.88,6.16 21.56,5.32 21.88,4.31C21.05,4.81 20.13,5.16 19.16,5.36C18.37,4.5 17.26,4 16,4C13.65,4 11.73,5.92 11.73,8.29C11.73,8.63 11.77,8.96 11.84,9.27C8.28,9.09 5.11,7.38 3,4.79C2.63,5.42 2.42,6.16 2.42,6.94C2.42,8.43 3.17,9.75 4.33,10.5C3.62,10.5 2.96,10.3 2.38,10C2.38,10 2.38,10 2.38,10.03C2.38,12.11 3.86,13.85 5.82,14.24C5.46,14.34 5.08,14.39 4.69,14.39C4.42,14.39 4.15,14.36 3.89,14.31C4.43,16 6,17.26 7.89,17.29C6.43,18.45 4.58,19.13 2.56,19.13C2.22,19.13 1.88,19.11 1.54,19.07C3.44,20.29 5.7,21 8.12,21C16,21 20.33,14.46 20.33,8.79C20.33,8.6 20.33,8.42 20.32,8.23C21.16,7.63 21.88,6.87 22.46,6Z',
  },
  {
    brandName: 'Instagram',
    href: 'https://instagram.com',
    path: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3z',
  },
  {
    brandName: 'Facebook',
    href: 'https://facebook.com',
    path: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2zm-1 15v-6h-2v-2h2V7c0-2.07 1.25-3.21 3.1-3.21c.88 0 1.64.07 1.87.1v1.98h-1.16c-1 0-1.19.47-1.19 1.16V9h2.22l-.28 2h-1.94v6H11z',
  },
];

const Footer = () => {
  return (
    <footer style={{ background: '#0F172A' }}>
      {/* Blue accent line at top */}
      <div
        className="h-1 w-full"
        style={{ background: 'linear-gradient(90deg, transparent 0%, #3B82F6 30%, #60A5FA 65%, transparent 100%)' }}
      />

      <div className="container mx-auto pt-14 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="xl:grid xl:grid-cols-4 xl:gap-10">

          {/* Brand column */}
          <div className="space-y-5 xl:col-span-1">
            <div className="flex flex-col leading-tight">
              <span
                className="font-extrabold text-xl"
                style={{ color: '#fff', fontFamily: 'var(--font-jakarta)' }}
              >
                Halley
              </span>
              <span
                className="text-xs font-medium tracking-wider"
                style={{ color: '#60A5FA' }}
              >
                MEDICAL SUPPLIES
              </span>
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'rgba(226,232,240,0.45)' }}
            >
              Your trusted partner in healthcare and medical supplies across the UAE. Serving 258,000+ professionals since 2009.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.brandName}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.brandName}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                  style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(226,232,240,0.55)' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#2563EB';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.color = 'rgba(226,232,240,0.55)';
                  }}
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={link.path} />
                  </svg>
                </a>
              ))}
            </div>

            {/* Trust badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold"
              style={{
                background: 'rgba(37,99,235,0.15)',
                border: '1px solid rgba(96,165,250,0.25)',
                color: '#93C5FD',
              }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              ISO Certified · Medical Grade
            </div>
          </div>

          {/* Link columns */}
          <div className="mt-12 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-3 xl:grid-cols-3">
            {Object.entries(FOOTER_LINKS).map(([title, links]) => (
              <div key={title}>
                <h3
                  className="text-xs font-bold tracking-widest uppercase mb-4"
                  style={{ color: '#60A5FA', fontFamily: 'var(--font-jakarta)' }}
                >
                  {title}
                </h3>
                <ul className="space-y-2.5">
                  {links.map(link => (
                    <li key={link.name}>
                      {link.href.startsWith('/') ? (
                        <Link
                          href={link.href}
                          className="text-sm transition-colors duration-150"
                          style={{ color: 'rgba(226,232,240,0.45)' }}
                          onMouseEnter={e => (e.currentTarget.style.color = '#E2E8F0')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(226,232,240,0.45)')}
                        >
                          {link.name}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="text-sm transition-colors duration-150"
                          style={{ color: 'rgba(226,232,240,0.45)' }}
                          onMouseEnter={e => (e.currentTarget.style.color = '#E2E8F0')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(226,232,240,0.45)')}
                        >
                          {link.name}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
        >
          <p className="text-xs" style={{ color: 'rgba(226,232,240,0.3)' }}>
            &copy; {new Date().getFullYear()} Halley Medical Supplies Ltd, UK. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs" style={{ color: 'rgba(226,232,240,0.3)' }}>Privacy Policy</span>
            <span className="text-xs" style={{ color: 'rgba(226,232,240,0.15)' }}>·</span>
            <span className="text-xs" style={{ color: 'rgba(226,232,240,0.3)' }}>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
