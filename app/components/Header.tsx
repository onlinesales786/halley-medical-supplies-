'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import Logo from './Logo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { HEADER_CATEGORIES, NAV_LINKS } from '../constants';

// ─── Icons ────────────────────────────────────────────────────────────────────

const SearchIcon = () => (
  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const BagIcon = () => (
  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.658-.463 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
  </svg>
);

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg className="w-[18px] h-[18px]" fill={filled ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
  </svg>
);

const MenuIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </svg>
);

const XIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// ─── Icon Button ─────────────────────────────────────────────────────────────

const IconBtn = ({
  children,
  onClick,
  label,
  href,
  active = false,
  badge,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label: string;
  href?: string;
  active?: boolean;
  badge?: number;
}) => {
  const cls = "relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-150";
  const style: React.CSSProperties = {
    color: active ? 'var(--c-brand)' : '#64748B',
    background: active ? 'var(--c-brand-pale)' : 'transparent',
  };
  const hoverIn = (e: React.MouseEvent<HTMLElement>) => {
    (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)';
    (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)';
  };
  const hoverOut = (e: React.MouseEvent<HTMLElement>) => {
    (e.currentTarget as HTMLElement).style.color = active ? 'var(--c-brand)' : '#64748B';
    (e.currentTarget as HTMLElement).style.background = active ? 'var(--c-brand-pale)' : 'transparent';
  };

  const inner = (
    <>
      {children}
      {badge !== undefined && badge > 0 && (
        <span
          className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 text-[9px] font-black rounded-full flex items-center justify-center leading-none"
          style={{ background: 'var(--c-brand)', color: '#fff' }}
        >
          {badge}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} className={cls} style={style} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
        {inner}
      </Link>
    );
  }
  return (
    <button aria-label={label} className={cls} style={style} onClick={onClick} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
      {inner}
    </button>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

const Header: React.FC = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const { itemCount, openCart } = useCart();
  const { wishlistIds } = useWishlist();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const q = searchQuery.trim();
      if (q) { router.push(`/search?q=${encodeURIComponent(q)}`); setSearchOpen(false); }
    }
    if (e.key === 'Escape') setSearchOpen(false);
  };

  const navLinks = NAV_LINKS.filter(l => l.name !== 'Home').slice(0, 3);

  return (
    <>
      <header
        className="sticky top-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.82)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: `1px solid ${scrolled ? 'rgba(191,219,254,0.9)' : 'rgba(191,219,254,0.5)'}`,
          boxShadow: scrolled ? '0 4px 32px rgba(37,99,235,0.07)' : 'none',
        }}
      >
        {/* ── Thin accent line ─────────────────────────────────────────── */}
        <div
          className="h-[3px] w-full"
          style={{ background: 'linear-gradient(90deg, var(--c-brand-light) 0%, var(--c-brand) 40%, var(--c-brand-mid) 70%, var(--c-brand-light) 100%)' }}
        />

        {/* ── Main Row ─────────────────────────────────────────────────── */}
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4 lg:gap-6 transition-all duration-300 ${scrolled ? 'h-14' : 'h-16'}`}>

          {/* Mobile toggle */}
          <button
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl transition-colors"
            style={{ color: '#475569' }}
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Menu"
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)'; (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#475569'; }}
          >
            {mobileOpen ? <XIcon /> : <MenuIcon />}
          </button>

          {/* Logo */}
          <Logo />

          {/* Separator */}
          <div className="hidden lg:block w-px h-6 mx-1" style={{ background: 'var(--c-border-light)' }} />

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5 flex-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-150 relative group"
                style={{ color: '#475569', fontFamily: 'var(--font-jakarta)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#475569'; }}
              >
                {link.name}
                <span
                  className="absolute bottom-1.5 left-4 right-4 h-[2px] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left"
                  style={{ background: 'var(--c-brand)' }}
                />
              </Link>
            ))}
          </nav>

          {/* Search — expandable pill */}
          <div className="hidden md:flex flex-1 max-w-[340px] xl:max-w-[420px] relative">
            {searchOpen ? (
              <div className="flex items-center w-full animate-fade-in" style={{ animationDuration: '0.15s' }}>
                <div
                  className="flex items-center w-full rounded-xl overflow-hidden"
                  style={{
                    background: '#fff',
                    border: '1.5px solid var(--c-brand)',
                    boxShadow: '0 0 0 4px rgba(37,99,235,0.07)',
                  }}
                >
                  <span className="pl-3.5 flex-shrink-0" style={{ color: 'var(--c-brand)' }}>
                    <SearchIcon />
                  </span>
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearch}
                    placeholder="Search medical supplies..."
                    className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent"
                    style={{ color: 'var(--c-text)', fontFamily: 'var(--font-nunito)' }}
                  />
                  <button
                    onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                    className="px-3 flex items-center justify-center transition-colors"
                    style={{ color: '#94A3B8' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#475569')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#94A3B8')}
                  >
                    <XIcon />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 rounded-xl text-sm transition-all duration-150 text-left"
                style={{
                  background: 'var(--c-brand-pale)',
                  color: '#94A3B8',
                  border: '1px solid transparent',
                  fontFamily: 'var(--font-nunito)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'var(--c-border)';
                  (e.currentTarget as HTMLElement).style.background = '#fff';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'transparent';
                  (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)';
                }}
              >
                <SearchIcon />
                <span className="text-sm">Search medical supplies...</span>
              </button>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1 ml-auto lg:ml-0">

            {/* Mobile search */}
            <div className="md:hidden">
              <IconBtn label="Search" onClick={() => setSearchOpen(v => !v)} active={searchOpen}>
                <SearchIcon />
              </IconBtn>
            </div>

            {/* Auth */}
            <div className="relative" ref={userMenuRef}>
              {session ? (
                <div className="relative">
                  <IconBtn label="Account" onClick={() => setUserMenuOpen(v => !v)} active={userMenuOpen}>
                    <UserIcon />
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 ring-1 ring-white" />
                  </IconBtn>
                  {userMenuOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 w-60 rounded-2xl p-1.5 z-50 animate-fade-in-up"
                      style={{
                        background: '#fff',
                        border: '1px solid var(--c-border-light)',
                        boxShadow: '0 16px 48px rgba(37,99,235,0.13)',
                      }}
                    >
                      <div className="px-4 py-3 mb-1" style={{ borderBottom: '1px solid var(--c-brand-pale)' }}>
                        <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>Signed in as</p>
                        <p className="text-sm font-bold truncate" style={{ color: 'var(--c-text)', fontFamily: 'var(--font-jakarta)' }}>{session.user?.email}</p>
                      </div>
                      {[{ label: 'My Profile', href: '/profile' }, { label: 'Order History', href: '/profile' }].map(item => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-150"
                          style={{ color: '#475569' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)'; (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#475569'; }}
                        >
                          {item.label}
                        </Link>
                      ))}
                      <button
                        onClick={() => signOut()}
                        className="w-full text-left px-4 py-2.5 mt-1 text-sm font-semibold rounded-xl transition-all duration-150"
                        style={{ color: '#EF4444', borderTop: '1px solid var(--c-brand-pale)' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#FEF2F2')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <IconBtn label="Sign In" href="/login">
                  <UserIcon />
                </IconBtn>
              )}
            </div>

            {/* Wishlist */}
            <div className="hidden sm:block">
              <IconBtn label="Wishlist" active={wishlistIds.length > 0}>
                <HeartIcon filled={wishlistIds.length > 0} />
              </IconBtn>
            </div>

            {/* Cart CTA */}
            <Link
              href="/cart"
              className="flex items-center gap-2 ml-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
              style={{
                background: 'var(--c-brand)',
                color: '#fff',
                fontFamily: 'var(--font-jakarta)',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-dark)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(37,99,235,0.28)';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'var(--c-brand)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                (e.currentTarget as HTMLElement).style.transform = 'none';
              }}
            >
              <span className="relative">
                <BagIcon />
                {itemCount > 0 && (
                  <span
                    className="absolute -top-2 -right-2 min-w-[16px] h-4 px-0.5 text-[9px] font-black rounded-full flex items-center justify-center leading-none"
                    style={{ background: '#fff', color: 'var(--c-brand)' }}
                  >
                    {itemCount}
                  </span>
                )}
              </span>
              <span className="hidden sm:inline">Cart</span>
            </Link>
          </div>
        </div>

        {/* ── Category strip ────────────────────────────────────────────── */}
        <div
          className={`overflow-hidden transition-all duration-300 ${scrolled ? 'h-0 opacity-0' : 'h-10 opacity-100'}`}
          style={{ borderTop: '1px solid rgba(191,219,254,0.4)' }}
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide w-full">
              {HEADER_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  href={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  className="flex-shrink-0 px-3 py-1 text-[11px] font-semibold rounded-lg whitespace-nowrap transition-all duration-150"
                  style={{ color: '#64748B', fontFamily: 'var(--font-jakarta)' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)';
                    (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.color = '#64748B';
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── Mobile menu ───────────────────────────────────────────────── */}
        {mobileOpen && (
          <div
            className="lg:hidden border-t animate-fade-in-up"
            style={{
              background: '#fff',
              borderColor: 'var(--c-border-light)',
              boxShadow: '0 12px 32px rgba(37,99,235,0.10)',
            }}
          >
            <div className="container mx-auto px-4 py-4 space-y-1">
              {/* Mobile search */}
              <div
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-3"
                style={{ background: 'var(--c-brand-pale)' }}
              >
                <SearchIcon />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearch}
                  placeholder="Search..."
                  className="flex-1 text-sm outline-none bg-transparent"
                  style={{ color: 'var(--c-text)', fontFamily: 'var(--font-nunito)' }}
                />
              </div>

              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center px-3 py-2.5 text-sm font-semibold rounded-xl transition-colors"
                  style={{ color: '#475569', fontFamily: 'var(--font-jakarta)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--c-brand-pale)'; (e.currentTarget as HTMLElement).style.color = 'var(--c-brand)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#475569'; }}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

    </>
  );
};

export default Header;
