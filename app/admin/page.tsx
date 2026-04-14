'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { CATEGORIES as SEED_CATS, PRODUCTS as SEED_PRODS } from '../constants';
import { supabaseBrowser } from '../lib/supabase';
import { 
  getCategoriesAction, addCategoryAction, updateCategoryAction, deleteCategoryAction,
  getProductsAction, addProductAction, updateProductAction, deleteProductAction,
  uploadImageAction
} from './actions';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Cat {
  id: string;
  name: string;
  items: string[];
  image: string;
  highlighted: boolean;
}

interface Prod {
  id: number;
  name: string;
  description: string;
  price: string;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  isNew: boolean;
  isTopSeller: boolean;
  isRecommended: boolean;
  specifications?: Record<string, string>;
}

type ToastKind = 'ok' | 'err' | 'info';
interface Toast { id: string; message: string; kind: ToastKind; }
type Tab = 'overview' | 'categories' | 'products';

// ─── Seed helpers ──────────────────────────────────────────────────────────────

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const seedCats = (): Cat[] =>
  (SEED_CATS as any[]).map((c, i) => ({
    id: `c${i}`,
    name: c.name,
    items: [...(c.items || [])],
    image: c.image,
    highlighted: !!(c.highlighted),
  }));

const seedProds = (): Prod[] =>
  (SEED_PRODS as any[]).map(p => ({
    id: p.id,
    name: p.name,
    description: p.description ?? '',
    price: p.price,
    image: p.image,
    category: p.category,
    rating: p.rating ?? 4,
    reviews: p.reviews ?? 0,
    isNew: !!p.isNew,
    isTopSeller: !!p.isTopSeller,
    isRecommended: !!p.isRecommended,
  }));

const getLS = <T,>(key: string, fallback: () => T): T => {
  if (typeof window === 'undefined') return fallback();
  try {
    const s = localStorage.getItem(key);
    return s ? JSON.parse(s) : fallback();
  } catch { return fallback(); }
};

// ─── Icons ─────────────────────────────────────────────────────────────────────

const Ico = {
  grid: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>,
  tag: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"/><path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z"/></svg>,
  box: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"/></svg>,
  plus: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>,
  edit: () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125"/></svg>,
  trash: () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>,
  close: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>,
  search: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>,
  back: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/></svg>,
  check: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>,
  warn: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>,
  star: () => <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>,
  upload: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>,
};

// ─── Toast ─────────────────────────────────────────────────────────────────────

const ToastBar = ({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: string) => void }) => (
  <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
    {toasts.map(t => (
      <div
        key={t.id}
        className="pointer-events-auto flex items-center gap-3 pl-4 pr-3 py-3 rounded-xl text-sm font-semibold shadow-2xl"
        style={{
          background: t.kind === 'ok' ? '#065F46' : t.kind === 'err' ? '#7F1D1D' : '#1E3A5F',
          color: '#fff',
          border: `1px solid ${t.kind === 'ok' ? '#10B981' : t.kind === 'err' ? '#EF4444' : '#3B82F6'}`,
          animation: 'slideInRight 0.3s ease-out',
          fontFamily: 'var(--font-jakarta)',
          minWidth: '280px',
        }}
      >
        <span style={{ color: t.kind === 'ok' ? '#10B981' : t.kind === 'err' ? '#EF4444' : '#60A5FA' }}>
          {t.kind === 'ok' ? <Ico.check /> : t.kind === 'err' ? <Ico.warn /> : <Ico.check />}
        </span>
        <span className="flex-1">{t.message}</span>
        <button onClick={() => dismiss(t.id)} className="opacity-50 hover:opacity-100 transition-opacity ml-2">
          <Ico.close />
        </button>
      </div>
    ))}
  </div>
);

// ─── Tag Input ─────────────────────────────────────────────────────────────────

const TagInput = ({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) => {
  const [val, setVal] = useState('');
  const add = () => {
    const v = val.trim();
    if (v && !tags.includes(v)) onChange([...tags, v]);
    setVal('');
  };
  return (
    <div
      className="min-h-[44px] flex flex-wrap gap-1.5 p-2 rounded-xl border transition-all"
      style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0' }}
    >
      {tags.map(t => (
        <span
          key={t}
          className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg"
          style={{ background: 'rgba(16,185,129,0.12)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)' }}
        >
          {t}
          <button
            type="button"
            onClick={() => onChange(tags.filter(x => x !== t))}
            className="opacity-60 hover:opacity-100 ml-0.5 transition-opacity"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </span>
      ))}
      <input
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
        onBlur={add}
        placeholder={tags.length === 0 ? 'Type and press Enter to add items…' : 'Add more…'}
        className="flex-1 min-w-[120px] text-sm bg-transparent outline-none placeholder-slate-400"
        style={{ color: '#0F172A', fontFamily: 'var(--font-nunito)' }}
      />
    </div>
  );
};

// ─── Confirm Modal ─────────────────────────────────────────────────────────────

const ConfirmModal = ({
  open, title, body, onConfirm, onCancel,
}: {
  open: boolean; title: string; body: string;
  onConfirm: () => void; onCancel: () => void;
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: '#1A2333', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)' }}
        >
          <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/>
          </svg>
        </div>
        <h3 className="text-base font-bold text-white text-center mb-1.5" style={{ fontFamily: 'var(--font-jakarta)' }}>{title}</h3>
        <p className="text-sm text-center mb-6" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-nunito)' }}>{body}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all"
            style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 text-sm font-bold rounded-xl transition-all"
            style={{ background: '#EF4444', color: '#fff' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#DC2626')}
            onMouseLeave={e => (e.currentTarget.style.background = '#EF4444')}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Form Field ────────────────────────────────────────────────────────────────

const FormField = ({
  label, children, hint,
}: {
  label: string; children: React.ReactNode; hint?: string;
}) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-jakarta)' }}>
      {label}
    </label>
    {children}
    {hint && <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-nunito)' }}>{hint}</p>}
  </div>
);

const inputCls = "w-full px-3.5 py-2.5 text-sm rounded-xl outline-none transition-all placeholder-slate-500";
const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.06)',
  border: '1.5px solid rgba(255,255,255,0.1)',
  color: '#fff',
  fontFamily: 'var(--font-nunito)',
};
const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.target.style.border = '1.5px solid #10B981';
  e.target.style.background = 'rgba(16,185,129,0.06)';
  e.target.style.boxShadow = '0 0 0 3px rgba(16,185,129,0.1)';
};
const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.target.style.border = '1.5px solid rgba(255,255,255,0.1)';
  e.target.style.background = 'rgba(255,255,255,0.06)';
  e.target.style.boxShadow = 'none';
};

// ─── Toggle ────────────────────────────────────────────────────────────────────

const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="flex items-center gap-3"
  >
    <div
      className="relative w-10 h-5 rounded-full transition-all duration-200 flex-shrink-0"
      style={{ background: checked ? '#10B981' : 'rgba(255,255,255,0.12)' }}
    >
      <div
        className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-200"
        style={{
          background: '#fff',
          left: checked ? 'calc(100% - 18px)' : '2px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
        }}
      />
    </div>
    <span className="text-sm" style={{ color: checked ? '#10B981' : 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-nunito)' }}>
      {label}
    </span>
  </button>
);

// ─── Badge ─────────────────────────────────────────────────────────────────────

const Badge = ({ label, color }: { label: string; color: 'emerald' | 'blue' | 'amber' | 'gray' }) => {
  const map = {
    emerald: { bg: 'rgba(16,185,129,0.12)', color: '#10B981', border: 'rgba(16,185,129,0.25)' },
    blue:    { bg: 'rgba(59,130,246,0.12)',  color: '#60A5FA', border: 'rgba(59,130,246,0.25)' },
    amber:   { bg: 'rgba(245,158,11,0.12)',  color: '#F59E0B', border: 'rgba(245,158,11,0.25)' },
    gray:    { bg: 'rgba(148,163,184,0.1)',  color: '#94A3B8', border: 'rgba(148,163,184,0.2)' },
  }[color];
  return (
    <span
      className="inline-flex text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider"
      style={{ background: map.bg, color: map.color, border: `1px solid ${map.border}` }}
    >
      {label}
    </span>
  );
};

// ─── Main Admin Page ───────────────────────────────────────────────────────────

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('categories');
  const [cats, setCats] = useState<Cat[]>([]);
  const [prods, setProds] = useState<Prod[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [catSearch, setCatSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  // Drawer state
  const [drawer, setDrawer] = useState<{ type: 'cat' | 'prod'; mode: 'add' | 'edit'; data?: Cat | Prod } | null>(null);
  const [delTarget, setDelTarget] = useState<{ type: 'cat' | 'prod'; id: string | number } | null>(null);

  // Form state — category
  const [fCatName, setFCatName] = useState('');
  const [fCatItems, setFCatItems] = useState<string[]>([]);
  const [fCatImage, setFCatImage] = useState('');
  const [fCatHighlighted, setFCatHighlighted] = useState(false);

  // Form state — product
  const [fProdName, setFProdName] = useState('');
  const [fProdDesc, setFProdDesc] = useState('');
  const [fProdPrice, setFProdPrice] = useState('');
  const [fProdImage, setFProdImage] = useState('');
  const [fProdCat, setFProdCat] = useState('');
  const [fProdRating, setFProdRating] = useState('4.5');
  const [fProdReviews, setFProdReviews] = useState('0');
  const [fProdNew, setFProdNew] = useState(false);
  const [fProdTop, setFProdTop] = useState(false);
  const [fProdRec, setFProdRec] = useState(false);
  const [fProdSpecs, setFProdSpecs] = useState<{key: string, value: string}[]>([]);

  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'prod' | 'cat') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast('File size too large (max 2MB)', 'err');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const publicUrl = await uploadImageAction(formData, target);

      if (target === 'prod') setFProdImage(publicUrl);
      else setFCatImage(publicUrl);
      
      toast('Image uploaded successfully!');
    } catch (err: unknown) {
      console.error('Upload error:', err);
      const msg = err instanceof Error ? err.message : 'Error uploading image';
      toast(msg, 'err');
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  // Load from Supabase on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [catsData, prodsData] = await Promise.all([
          getCategoriesAction(),
          getProductsAction()
        ]);
        
        setCats(catsData.map((c: any) => ({
          id: c.id,
          name: c.name,
          items: c.items || [],
          image: c.image || '',
          highlighted: c.highlighted || false
        })));

        setProds(prodsData.map((p: any) => ({
          id: p.id,
          name: p.name,
          description: p.description || '',
          price: p.price,
          image: p.image || '',
          category: p.category || '',
          rating: Number(p.rating) || 4.5,
          reviews: p.reviews || 0,
          isNew: p.is_new || false,
          isTopSeller: p.is_top_seller || false,
          isRecommended: p.is_recommended || false,
          specifications: p.specifications || undefined
        })));
      } catch (err: any) {
        console.error('Failed to load data', err);
        // Silently fail or use toast
      }
    }
    loadData();
  }, []);

  // Toast helpers
  const toast = useCallback((message: string, kind: ToastKind = 'ok') => {
    const id = uid();
    setToasts(t => [...t, { id, message, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);
  const dismissToast = (id: string) => setToasts(t => t.filter(x => x.id !== id));

  // ── Drawer open helpers ──────────────────────────────────────────────────────

  const openAddCat = () => {
    setFCatName(''); setFCatItems([]); setFCatImage(''); setFCatHighlighted(false);
    setDrawer({ type: 'cat', mode: 'add' });
  };

  const openEditCat = (c: Cat) => {
    setFCatName(c.name); setFCatItems([...c.items]); setFCatImage(c.image); setFCatHighlighted(c.highlighted);
    setDrawer({ type: 'cat', mode: 'edit', data: c });
  };

  const openAddProd = () => {
    setFProdName(''); setFProdDesc(''); setFProdPrice(''); setFProdImage('');
    setFProdCat(cats[0]?.name ?? ''); setFProdRating('4.5'); setFProdReviews('0');
    setFProdNew(false); setFProdTop(false); setFProdRec(false);
    setFProdSpecs([]);
    setDrawer({ type: 'prod', mode: 'add' });
  };

  const openEditProd = (p: Prod) => {
    setFProdName(p.name); setFProdDesc(p.description); setFProdPrice(p.price); setFProdImage(p.image);
    setFProdCat(p.category); setFProdRating(String(p.rating)); setFProdReviews(String(p.reviews));
    setFProdNew(p.isNew); setFProdTop(p.isTopSeller); setFProdRec(p.isRecommended);
    setFProdSpecs(p.specifications ? Object.entries(p.specifications).map(([key, value]) => ({ key, value })) : []);
    setDrawer({ type: 'prod', mode: 'edit', data: p });
  };

  // ── CRUD: Categories ─────────────────────────────────────────────────────────

  const submitCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fCatName.trim()) { toast('Category name is required.', 'err'); return; }
    
    try {
      if (drawer?.mode === 'add') {
        const newCat = await addCategoryAction({
          name: fCatName.trim(), items: fCatItems, image: fCatImage, highlighted: fCatHighlighted
        });
        setCats([...cats, { ...newCat, items: newCat.items || [], image: newCat.image || '', highlighted: newCat.highlighted || false }]);
        toast(`Category "${newCat.name}" created.`);
      } else if (drawer?.mode === 'edit' && drawer.data) {
        const updated = await updateCategoryAction((drawer.data as Cat).id, {
          name: fCatName.trim(), items: fCatItems, image: fCatImage, highlighted: fCatHighlighted
        });
        setCats(cats.map(c => c.id === updated.id ? { ...updated, items: updated.items || [], image: updated.image || '', highlighted: updated.highlighted || false } : c));
        toast(`Category "${fCatName.trim()}" updated.`);
      }
      setDrawer(null);
    } catch (err: any) {
      toast(err.message || 'Error saving category', 'err');
    }
  };

  const deleteCat = async (id: string) => {
    const cat = cats.find(c => c.id === id);
    try {
      await deleteCategoryAction(id);
      setCats(cats.filter(c => c.id !== id));
      toast(`Category "${cat?.name}" deleted.`, 'info');
      setDelTarget(null);
    } catch (err: any) {
      toast(err.message || 'Error deleting category', 'err');
    }
  };

  // ── CRUD: Products ───────────────────────────────────────────────────────────

  const submitProd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fProdName.trim()) { toast('Product name is required.', 'err'); return; }
    if (!fProdPrice.trim()) { toast('Price is required.', 'err'); return; }

    try {
      const specsRecord = fProdSpecs.reduce((acc, curr) => {
        if (curr.key.trim() && curr.value.trim()) {
          acc[curr.key.trim()] = curr.value.trim();
        }
        return acc;
      }, {} as Record<string, string>);

      const prodData = {
        name: fProdName.trim(), description: fProdDesc.trim(), price: fProdPrice.trim(),
        image: fProdImage.trim(), category: fProdCat,
        rating: parseFloat(fProdRating) || 4,
        reviews: parseInt(fProdReviews) || 0,
        isNew: fProdNew, isTopSeller: fProdTop, isRecommended: fProdRec,
        specifications: Object.keys(specsRecord).length > 0 ? specsRecord : undefined,
      };

      if (drawer?.mode === 'add') {
        const newProd = await addProductAction(prodData);
        setProds([...prods, {
          id: newProd.id, name: newProd.name, description: newProd.description || '', price: newProd.price,
          image: newProd.image || '', category: newProd.category || '',
          rating: Number(newProd.rating) || 4.5, reviews: newProd.reviews || 0,
          isNew: newProd.is_new || false, isTopSeller: newProd.is_top_seller || false, isRecommended: newProd.is_recommended || false,
          specifications: newProd.specifications || undefined
        }]);
        toast(`Product "${newProd.name}" created.`);
      } else if (drawer?.mode === 'edit' && drawer.data) {
        const updated = await updateProductAction((drawer.data as Prod).id, prodData);
        setProds(prods.map(p => p.id === updated.id ? {
          id: updated.id, name: updated.name, description: updated.description || '', price: updated.price,
          image: updated.image || '', category: updated.category || '',
          rating: Number(updated.rating) || 4.5, reviews: updated.reviews || 0,
          isNew: updated.is_new || false, isTopSeller: updated.is_top_seller || false, isRecommended: updated.is_recommended || false,
          specifications: updated.specifications || undefined
        } : p));
        toast(`Product "${fProdName.trim()}" updated.`);
      }
      setDrawer(null);
    } catch (err: any) {
      toast(err.message || 'Error saving product', 'err');
    }
  };
  const deleteProd = async (id: number) => {
    const prod = prods.find(p => p.id === id);
    try {
      await deleteProductAction(id);
      setProds(prods.filter(p => p.id !== id));
      toast(`Product "${prod?.name}" deleted.`, 'info');
      setDelTarget(null);
    } catch (err: any) {
      toast(err.message || 'Error deleting product', 'err');
    }
  };

  // ── Filtered data ────────────────────────────────────────────────────────────

  const filteredCats = cats.filter(c =>
    c.name.toLowerCase().includes(catSearch.toLowerCase())
  );

  const filteredProds = prods.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(prodSearch.toLowerCase());
    const matchCat = catFilter === 'All' || p.category === catFilter;
    return matchSearch && matchCat;
  });

  // ── Stats ────────────────────────────────────────────────────────────────────

  const stats = [
    { label: 'Categories', value: cats.length, icon: '◈', color: '#10B981' },
    { label: 'Products', value: prods.length, icon: '⬡', color: '#3B82F6' },
    { label: 'Top Sellers', value: prods.filter(p => p.isTopSeller).length, icon: '★', color: '#F59E0B' },
    { label: 'New Arrivals', value: prods.filter(p => p.isNew).length, icon: '◉', color: '#8B5CF6' },
  ];

  // ── Nav items ────────────────────────────────────────────────────────────────

  const navItems: { id: Tab; label: string; icon: keyof typeof Ico }[] = [
    { id: 'overview',    label: 'Overview',    icon: 'grid' },
    { id: 'categories',  label: 'Categories',  icon: 'tag' },
    { id: 'products',    label: 'Products',    icon: 'box' },
  ];

  return (
    <>
      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInDrawer {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes revealRow {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .row-reveal { animation: revealRow 0.25s ease-out both; }
        .scrollbar-thin::-webkit-scrollbar { width: 4px; height: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 4px; }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.22); }
        .light-scroll::-webkit-scrollbar { width: 4px; }
        .light-scroll::-webkit-scrollbar-track { background: transparent; }
        .light-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 4px; }
      `}</style>

      <div className="flex h-full w-full overflow-hidden" style={{ fontFamily: 'var(--font-jakarta)' }}>

        {/* ── SIDEBAR ──────────────────────────────────────────────────────── */}
        <aside
          className="flex-shrink-0 w-56 flex flex-col h-full overflow-y-auto scrollbar-thin"
          style={{ background: '#0B1120', borderRight: '1px solid rgba(255,255,255,0.05)' }}
        >
          {/* Logo */}
          <div className="px-5 pt-6 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#10B981' }}
              >
                <span className="text-[9px] font-black text-white tracking-tight">HMS</span>
              </div>
              <div className="leading-none">
                <p className="text-xs font-bold text-white" style={{ fontFamily: 'var(--font-jakarta)' }}>Halley</p>
                <p className="text-[8px] font-bold uppercase tracking-widest" style={{ color: '#10B981' }}>Admin Portal</p>
              </div>
            </div>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg"
              style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}
            >
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#10B981' }}>
                <span className="text-[8px] font-black text-white">A</span>
              </div>
              <div className="leading-none min-w-0">
                <p className="text-[11px] font-semibold text-white truncate">Admin</p>
                <p className="text-[9px]" style={{ color: 'rgba(16,185,129,0.7)' }}>Super Admin</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            <p className="text-[9px] font-bold uppercase tracking-[0.15em] px-2 mb-2" style={{ color: 'rgba(255,255,255,0.25)' }}>Management</p>
            {navItems.map(item => {
              const Icon = Ico[item.icon];
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 text-left"
                  style={{
                    background: active ? 'rgba(16,185,129,0.12)' : 'transparent',
                    color: active ? '#10B981' : 'rgba(255,255,255,0.45)',
                    border: active ? '1px solid rgba(16,185,129,0.2)' : '1px solid transparent',
                  }}
                  onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; }}}
                  onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; }}}
                >
                  <span className="flex-shrink-0"><Icon /></span>
                  {item.label}
                  {item.id === 'categories' && <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981' }}>{cats.length}</span>}
                  {item.id === 'products' && <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: 'rgba(59,130,246,0.15)', color: '#60A5FA' }}>{prods.length}</span>}
                </button>
              );
            })}
          </nav>

          {/* Back to site */}
          <div className="px-3 pb-5">
            <Link
              href="/"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150"
              style={{ color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.background = 'transparent'; }}
            >
              <Ico.back />
              Back to store
            </Link>
          </div>
        </aside>

        {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
        <main
          className="flex-1 flex flex-col h-full overflow-hidden"
          style={{ background: '#F1F5F9' }}
        >
          {/* Top bar */}
          <div
            className="flex-shrink-0 flex items-center justify-between px-6 h-14"
            style={{ background: '#fff', borderBottom: '1px solid #E2E8F0' }}
          >
            <div className="flex items-center gap-2 text-sm" style={{ color: '#94A3B8' }}>
              <span className="font-medium" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Admin</span>
              <span>/</span>
              <span className="capitalize font-medium" style={{ color: '#10B981' }}>{tab}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}>
                ● Live
              </span>
            </div>
          </div>

          {/* Scrollable content area */}
          <div className="flex-1 overflow-y-auto light-scroll px-6 py-6">

            {/* ── OVERVIEW ── */}
            {tab === 'overview' && (
              <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <div className="mb-6">
                  <h1 className="text-xl font-extrabold mb-0.5" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Dashboard Overview</h1>
                  <p className="text-sm" style={{ color: '#64748B', fontFamily: 'var(--font-nunito)' }}>Manage your entire product catalog from here.</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {stats.map((s, i) => (
                    <div
                      key={s.label}
                      className="bg-white rounded-2xl p-5"
                      style={{ border: '1px solid #E2E8F0', animation: `revealRow 0.3s ease-out ${i * 0.07}s both` }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-black" style={{ color: s.color }}>{s.icon}</span>
                        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#94A3B8', fontFamily: 'var(--font-jakarta)' }}>{s.label}</span>
                      </div>
                      <p className="text-3xl font-black" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Quick actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid #E2E8F0' }}>
                    <h3 className="text-sm font-bold mb-3" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Recent Categories</h3>
                    <div className="space-y-2">
                      {cats.slice(0, 5).map(c => (
                        <div key={c.id} className="flex items-center justify-between py-1.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
                              {c.image && <img src={c.image} alt={c.name} className="w-full h-full object-cover" />}
                            </div>
                            <span className="text-sm font-medium" style={{ color: '#334155', fontFamily: 'var(--font-nunito)' }}>{c.name}</span>
                          </div>
                          <span className="text-xs font-mono" style={{ color: '#94A3B8' }}>{c.items.length} items</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setTab('categories')} className="mt-3 text-xs font-bold transition-colors" style={{ color: '#10B981' }}>View all →</button>
                  </div>
                  <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid #E2E8F0' }}>
                    <h3 className="text-sm font-bold mb-3" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Recent Products</h3>
                    <div className="space-y-2">
                      {prods.slice(0, 5).map(p => (
                        <div key={p.id} className="flex items-center justify-between py-1.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
                              {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover" />}
                            </div>
                            <div>
                              <p className="text-sm font-medium truncate max-w-[150px]" style={{ color: '#334155', fontFamily: 'var(--font-nunito)' }}>{p.name}</p>
                              <p className="text-[11px]" style={{ color: '#94A3B8' }}>{p.category}</p>
                            </div>
                          </div>
                          <span className="text-xs font-bold font-mono" style={{ color: '#0F172A' }}>AED {(parseFloat(p.price.replace('$','')) * 3.67).toFixed(0)}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setTab('products')} className="mt-3 text-xs font-bold transition-colors" style={{ color: '#3B82F6' }}>View all →</button>
                  </div>
                </div>
              </div>
            )}

            {/* ── CATEGORIES ── */}
            {tab === 'categories' && (
              <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h1 className="text-xl font-extrabold mb-0.5" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Categories</h1>
                    <p className="text-sm" style={{ color: '#64748B', fontFamily: 'var(--font-nunito)' }}>{cats.length} categories in catalog</p>
                  </div>
                  <button
                    onClick={openAddCat}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all"
                    style={{ background: '#10B981', color: '#fff', boxShadow: '0 4px 14px rgba(16,185,129,0.35)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#059669'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#10B981'; (e.currentTarget as HTMLElement).style.transform = 'none'; }}
                  >
                    <Ico.plus /> Add Category
                  </button>
                </div>

                {/* Search */}
                <div className="relative mb-4 max-w-sm">
                  <span className="absolute inset-y-0 left-3.5 flex items-center" style={{ color: '#94A3B8' }}><Ico.search /></span>
                  <input
                    value={catSearch}
                    onChange={e => setCatSearch(e.target.value)}
                    placeholder="Search categories…"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none bg-white"
                    style={{ border: '1.5px solid #E2E8F0', color: '#0F172A', fontFamily: 'var(--font-nunito)' }}
                    onFocus={e => { e.target.style.border = '1.5px solid #10B981'; e.target.style.boxShadow = '0 0 0 3px rgba(16,185,129,0.1)'; }}
                    onBlur={e => { e.target.style.border = '1.5px solid #E2E8F0'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>

                {/* Table card */}
                <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>
                  <div className="grid text-[11px] font-bold uppercase tracking-wider px-5 py-3" style={{ color: '#94A3B8', gridTemplateColumns: '2.5rem 1fr 1fr 7rem 6rem 5.5rem', borderBottom: '1px solid #F1F5F9' }}>
                    <span></span>
                    <span>Name</span>
                    <span>Sub-items</span>
                    <span>Highlighted</span>
                    <span>Products</span>
                    <span className="text-right">Actions</span>
                  </div>

                  {filteredCats.length === 0 ? (
                    <div className="py-16 text-center">
                      <p className="text-sm font-medium" style={{ color: '#94A3B8', fontFamily: 'var(--font-nunito)' }}>No categories found.</p>
                    </div>
                  ) : (
                    filteredCats.map((c, i) => {
                      const prodCount = prods.filter(p => p.category === c.name).length;
                      return (
                        <div
                          key={c.id}
                          className="row-reveal grid items-center px-5 py-3.5 transition-colors"
                          style={{
                            gridTemplateColumns: '2.5rem 1fr 1fr 7rem 6rem 5.5rem',
                            borderBottom: i < filteredCats.length - 1 ? '1px solid #F8FAFC' : 'none',
                            animationDelay: `${i * 0.04}s`,
                          }}
                          onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          {/* Thumbnail */}
                          <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                            {c.image && <img src={c.image} alt={c.name} className="w-full h-full object-cover" />}
                          </div>

                          {/* Name */}
                          <div>
                            <p className="text-sm font-semibold" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>{c.name}</p>
                          </div>

                          {/* Items */}
                          <div className="flex flex-wrap gap-1 pr-4">
                            {c.items.slice(0, 3).map(it => (
                              <span key={it} className="text-[10px] font-medium px-2 py-0.5 rounded-md" style={{ background: '#F1F5F9', color: '#64748B', border: '1px solid #E2E8F0' }}>{it}</span>
                            ))}
                            {c.items.length > 3 && (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-md" style={{ background: '#F1F5F9', color: '#94A3B8' }}>+{c.items.length - 3}</span>
                            )}
                          </div>

                          {/* Highlighted */}
                          <div>
                            {c.highlighted
                              ? <Badge label="Highlighted" color="emerald" />
                              : <Badge label="Standard" color="gray" />}
                          </div>

                          {/* Product count */}
                          <div>
                            <span className="text-sm font-mono font-bold" style={{ color: '#334155' }}>{prodCount}</span>
                            <span className="text-xs ml-1" style={{ color: '#94A3B8' }}>products</span>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEditCat(c)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                              style={{ background: '#F0F9FF', color: '#3B82F6', border: '1px solid #DBEAFE' }}
                              title="Edit"
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#3B82F6'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#F0F9FF'; (e.currentTarget as HTMLElement).style.color = '#3B82F6'; }}
                            >
                              <Ico.edit />
                            </button>
                            <button
                              onClick={() => setDelTarget({ type: 'cat', id: c.id })}
                              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                              style={{ background: '#FFF1F2', color: '#EF4444', border: '1px solid #FECDD3' }}
                              title="Delete"
                              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#EF4444'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#FFF1F2'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
                            >
                              <Ico.trash />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* ── PRODUCTS ── */}
            {tab === 'products' && (
              <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h1 className="text-xl font-extrabold mb-0.5" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>Products</h1>
                    <p className="text-sm" style={{ color: '#64748B', fontFamily: 'var(--font-nunito)' }}>{prods.length} products in catalog</p>
                  </div>
                  <button
                    onClick={openAddProd}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all"
                    style={{ background: '#2563EB', color: '#fff', boxShadow: '0 4px 14px rgba(37,99,235,0.35)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#1D4ED8'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#2563EB'; (e.currentTarget as HTMLElement).style.transform = 'none'; }}
                  >
                    <Ico.plus /> Add Product
                  </button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative flex-1 max-w-sm">
                    <span className="absolute inset-y-0 left-3.5 flex items-center" style={{ color: '#94A3B8' }}><Ico.search /></span>
                    <input
                      value={prodSearch}
                      onChange={e => setProdSearch(e.target.value)}
                      placeholder="Search products…"
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none bg-white"
                      style={{ border: '1.5px solid #E2E8F0', color: '#0F172A', fontFamily: 'var(--font-nunito)' }}
                      onFocus={e => { e.target.style.border = '1.5px solid #2563EB'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; }}
                      onBlur={e => { e.target.style.border = '1.5px solid #E2E8F0'; e.target.style.boxShadow = 'none'; }}
                    />
                  </div>
                  <select
                    value={catFilter}
                    onChange={e => setCatFilter(e.target.value)}
                    className="py-2.5 px-3.5 text-sm rounded-xl outline-none bg-white"
                    style={{ border: '1.5px solid #E2E8F0', color: '#0F172A', fontFamily: 'var(--font-nunito)' }}
                  >
                    <option value="All">All Categories</option>
                    {cats.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                {/* Table card */}
                <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>
                  <div className="grid text-[11px] font-bold uppercase tracking-wider px-5 py-3" style={{ color: '#94A3B8', gridTemplateColumns: '2.5rem 1fr 8rem 6rem 8rem 6rem 5.5rem', borderBottom: '1px solid #F1F5F9' }}>
                    <span></span>
                    <span>Product</span>
                    <span>Category</span>
                    <span>Price</span>
                    <span>Badges</span>
                    <span>Rating</span>
                    <span className="text-right">Actions</span>
                  </div>

                  {filteredProds.length === 0 ? (
                    <div className="py-16 text-center">
                      <p className="text-sm font-medium" style={{ color: '#94A3B8', fontFamily: 'var(--font-nunito)' }}>No products found.</p>
                    </div>
                  ) : (
                    filteredProds.map((p, i) => (
                      <div
                        key={p.id}
                        className="row-reveal grid items-center px-5 py-3.5 transition-colors"
                        style={{
                          gridTemplateColumns: '2.5rem 1fr 8rem 6rem 8rem 6rem 5.5rem',
                          borderBottom: i < filteredProds.length - 1 ? '1px solid #F8FAFC' : 'none',
                          animationDelay: `${i * 0.03}s`,
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        {/* Thumb */}
                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                          {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover" />}
                        </div>

                        {/* Name */}
                        <div className="pr-3 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: '#0F172A', fontFamily: 'var(--font-jakarta)' }}>{p.name}</p>
                          {p.description && <p className="text-[11px] truncate" style={{ color: '#94A3B8' }}>{p.description}</p>}
                        </div>

                        {/* Category */}
                        <span className="text-xs font-medium truncate" style={{ color: '#64748B', fontFamily: 'var(--font-nunito)' }}>{p.category}</span>

                        {/* Price */}
                        <span className="text-sm font-bold font-mono" style={{ color: '#0F172A' }}>
                          AED {parseFloat(p.price.replace(/[^0-9.]/g, '')).toFixed(2)}
                        </span>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-1">
                          {p.isNew && <Badge label="New" color="blue" />}
                          {p.isTopSeller && <Badge label="Top" color="amber" />}
                          {p.isRecommended && <Badge label="Rec" color="emerald" />}
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-1">
                          <span className="text-amber-400"><Ico.star /></span>
                          <span className="text-xs font-bold font-mono" style={{ color: '#334155' }}>{p.rating.toFixed(1)}</span>
                          <span className="text-[10px]" style={{ color: '#94A3B8' }}>({p.reviews})</span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditProd(p)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                            style={{ background: '#F0F9FF', color: '#3B82F6', border: '1px solid #DBEAFE' }}
                            title="Edit"
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#3B82F6'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#F0F9FF'; (e.currentTarget as HTMLElement).style.color = '#3B82F6'; }}
                          >
                            <Ico.edit />
                          </button>
                          <button
                            onClick={() => setDelTarget({ type: 'prod', id: p.id })}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                            style={{ background: '#FFF1F2', color: '#EF4444', border: '1px solid #FECDD3' }}
                            title="Delete"
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#EF4444'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#FFF1F2'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
                          >
                            <Ico.trash />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        </main>

        {/* ── DRAWER ───────────────────────────────────────────────────────── */}
        {drawer && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-[300]"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', animation: 'fadeIn 0.2s ease-out' }}
              onClick={() => setDrawer(null)}
            />

            {/* Panel */}
            <div
              className="fixed top-0 right-0 bottom-0 z-[400] flex flex-col w-full max-w-md overflow-hidden"
              style={{
                background: '#141E2E',
                borderLeft: '1px solid rgba(255,255,255,0.07)',
                animation: 'slideInDrawer 0.3s cubic-bezier(0.16,1,0.3,1)',
                boxShadow: '-24px 0 80px rgba(0,0,0,0.4)',
              }}
            >
              {/* Drawer header */}
              <div
                className="flex items-center justify-between px-6 py-4 flex-shrink-0"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-0.5" style={{ color: '#10B981' }}>
                    {drawer.mode === 'add' ? 'Create New' : 'Edit'}
                  </p>
                  <h2 className="text-base font-extrabold text-white" style={{ fontFamily: 'var(--font-jakarta)' }}>
                    {drawer.type === 'cat' ? 'Category' : 'Product'}
                  </h2>
                </div>
                <button
                  onClick={() => setDrawer(null)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                  style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)'; }}
                >
                  <Ico.close />
                </button>
              </div>

              {/* Drawer body */}
              <div className="flex-1 overflow-y-auto scrollbar-thin px-6 py-5">

                {/* ── Category Form ── */}
                {drawer.type === 'cat' && (
                  <form id="catForm" onSubmit={submitCat} className="space-y-5">
                    <FormField label="Category Name">
                      <input
                        value={fCatName}
                        onChange={e => setFCatName(e.target.value)}
                        placeholder="e.g. Surgical Equipment"
                        required
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                    </FormField>

                    <FormField label="Sub-items" hint="Press Enter to add each sub-item">
                      <div
                        className="rounded-xl border"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1.5px solid rgba(255,255,255,0.1)' }}
                      >
                        <div className="min-h-[44px] flex flex-wrap gap-1.5 p-2">
                          {fCatItems.map(t => (
                            <span
                              key={t}
                              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg"
                              style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)' }}
                            >
                              {t}
                              <button type="button" onClick={() => setFCatItems(fCatItems.filter(x => x !== t))} className="opacity-60 hover:opacity-100 transition-opacity ml-0.5">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                              </button>
                            </span>
                          ))}
                          <input
                            placeholder={fCatItems.length === 0 ? 'Type and press Enter…' : 'Add more…'}
                            className="flex-1 min-w-[120px] text-sm bg-transparent outline-none placeholder-slate-500 px-1"
                            style={{ color: '#fff', fontFamily: 'var(--font-nunito)' }}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const v = (e.target as HTMLInputElement).value.trim();
                                if (v && !fCatItems.includes(v)) setFCatItems([...fCatItems, v]);
                                (e.target as HTMLInputElement).value = '';
                              }
                            }}
                          />
                        </div>
                      </div>
                    </FormField>

                    <FormField label="Image URL" hint="Direct link or upload from computer">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            value={fCatImage}
                            onChange={e => setFCatImage(e.target.value)}
                            placeholder="https://images.unsplash.com/…"
                            className={inputCls}
                            style={inputStyle}
                            onFocus={inputFocus}
                            onBlur={inputBlur}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center justify-center gap-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                          style={{ 
                            background: 'rgba(255,255,255,0.06)', 
                            color: '#fff', 
                            border: '1.5px solid rgba(255,255,255,0.1)',
                            opacity: uploading ? 0.5 : 1
                          }}
                          onMouseEnter={e => { if(!uploading) e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                          onMouseLeave={e => { if(!uploading) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                        >
                          {uploading ? (
                            <span className="flex items-center gap-2">
                              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              ...
                            </span>
                          ) : (
                            <>
                              <Ico.upload /> Upload
                            </>
                          )}
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={(e) => handleFileUpload(e, 'cat')}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                      {fCatImage && (
                        <div className="mt-2 h-24 rounded-xl overflow-hidden bg-slate-900">
                          <img src={fCatImage} alt="preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        </div>
                      )}
                    </FormField>

                    <Toggle checked={fCatHighlighted} onChange={setFCatHighlighted} label="Highlighted (featured on homepage)" />
                  </form>
                )}

                {/* ── Product Form ── */}
                {drawer.type === 'prod' && (
                  <form id="prodForm" onSubmit={submitProd} className="space-y-5">
                    <FormField label="Product Name">
                      <input
                        value={fProdName}
                        onChange={e => setFProdName(e.target.value)}
                        placeholder="e.g. Advanced Pulse Oximeter"
                        required
                        className={inputCls}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                    </FormField>

                    <FormField label="Description">
                      <textarea
                        value={fProdDesc}
                        onChange={e => setFProdDesc(e.target.value)}
                        placeholder="Brief product description…"
                        rows={2}
                        className={inputCls + ' resize-none'}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Price (AED)" hint='e.g. "299"'>
                        <input
                          value={fProdPrice}
                          onChange={e => setFProdPrice(e.target.value)}
                          placeholder="0.00"
                          required
                          className={inputCls}
                          style={inputStyle}
                          onFocus={inputFocus}
                          onBlur={inputBlur}
                        />
                      </FormField>

                      <FormField label="Category">
                        <select
                          value={fProdCat}
                          onChange={e => setFProdCat(e.target.value)}
                          className={inputCls}
                          style={{ ...inputStyle, appearance: 'none' }}
                          onFocus={inputFocus}
                          onBlur={inputBlur}
                        >
                          {cats.map(c => <option key={c.id} value={c.name} style={{ background: '#1A2333' }}>{c.name}</option>)}
                        </select>
                      </FormField>
                    </div>

                    <FormField label="Image URL" hint="Direct link or upload from computer">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            value={fProdImage}
                            onChange={e => setFProdImage(e.target.value)}
                            placeholder="https://…"
                            className={inputCls}
                            style={inputStyle}
                            onFocus={inputFocus}
                            onBlur={inputBlur}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center justify-center gap-2 px-4 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
                          style={{ 
                            background: 'rgba(255,255,255,0.06)', 
                            color: '#fff', 
                            border: '1.5px solid rgba(255,255,255,0.1)',
                            opacity: uploading ? 0.5 : 1
                          }}
                          onMouseEnter={e => { if(!uploading) e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                          onMouseLeave={e => { if(!uploading) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                        >
                          {uploading ? (
                            <span className="flex items-center gap-2">
                              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              ...
                            </span>
                          ) : (
                            <>
                              <Ico.upload /> Upload
                            </>
                          )}
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={(e) => handleFileUpload(e, 'prod')}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                      {fProdImage && (
                        <div className="mt-2 h-20 rounded-xl overflow-hidden bg-slate-900">
                          <img src={fProdImage} alt="preview" className="w-full h-full object-contain p-2" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        </div>
                      )}
                    </FormField>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Rating (0–5)">
                        <input
                          type="number" min="0" max="5" step="0.1"
                          value={fProdRating}
                          onChange={e => setFProdRating(e.target.value)}
                          className={inputCls}
                          style={inputStyle}
                          onFocus={inputFocus}
                          onBlur={inputBlur}
                        />
                      </FormField>
                      <FormField label="Reviews count">
                        <input
                          type="number" min="0"
                          value={fProdReviews}
                          onChange={e => setFProdReviews(e.target.value)}
                          className={inputCls}
                          style={inputStyle}
                          onFocus={inputFocus}
                          onBlur={inputBlur}
                        />
                      </FormField>
                    </div>

                    <FormField label="Product Labels">
                      <div className="space-y-2 pt-1">
                        <Toggle checked={fProdNew} onChange={setFProdNew} label="New Arrival" />
                        <Toggle checked={fProdTop} onChange={setFProdTop} label="Top Seller" />
                        <Toggle checked={fProdRec} onChange={setFProdRec} label="Recommended" />
                      </div>
                    </FormField>

                    <div className="border-t border-white/10 pt-4 mt-2">
                      <div className="flex items-center justify-between mb-3">
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-white/60">
                          Specifications (Optional)
                        </label>
                        <button
                          type="button"
                          onClick={() => setFProdSpecs([...fProdSpecs, { key: '', value: '' }])}
                          className="text-[10px] font-bold bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded"
                        >
                          + Add Spec
                        </button>
                      </div>
                      
                      {fProdSpecs.length === 0 ? (
                        <p className="text-[11px] text-white/30 italic">No specifications added.</p>
                      ) : (
                        <div className="space-y-3">
                          {fProdSpecs.map((spec, i) => (
                            <div key={i} className="flex gap-2 items-start">
                              <input
                                placeholder="Label (e.g. Battery)"
                                value={spec.key}
                                onChange={e => {
                                  const newSpecs = [...fProdSpecs];
                                  newSpecs[i].key = e.target.value;
                                  setFProdSpecs(newSpecs);
                                }}
                                className="flex-1 bg-white/5 border border-white/10 text-white text-xs rounded-lg p-2 outline-none focus:border-blue-500"
                              />
                              <input
                                placeholder="Value (e.g. 7 Days)"
                                value={spec.value}
                                onChange={e => {
                                  const newSpecs = [...fProdSpecs];
                                  newSpecs[i].value = e.target.value;
                                  setFProdSpecs(newSpecs);
                                }}
                                className="flex-1 bg-white/5 border border-white/10 text-white text-xs rounded-lg p-2 outline-none focus:border-blue-500"
                              />
                              <button
                                type="button"
                                onClick={() => setFProdSpecs(fProdSpecs.filter((_, idx) => idx !== i))}
                                className="p-2 text-red-400 hover:bg-white/10 rounded-lg shrink-0 mt-0.5"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </form>
                )}
              </div>

              {/* Drawer footer */}
              <div
                className="flex items-center gap-3 px-6 py-4 flex-shrink-0"
                style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}
              >
                <button
                  type="button"
                  onClick={() => setDrawer(null)}
                  className="flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all"
                  style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form={drawer.type === 'cat' ? 'catForm' : 'prodForm'}
                  className="flex-1 py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                  style={{
                    background: drawer.type === 'cat' ? '#10B981' : '#2563EB',
                    color: '#fff',
                    boxShadow: drawer.type === 'cat' ? '0 4px 14px rgba(16,185,129,0.35)' : '0 4px 14px rgba(37,99,235,0.35)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                >
                  <Ico.check />
                  {drawer.mode === 'add' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── DELETE CONFIRM MODAL ──────────────────────────────────────────── */}
        <ConfirmModal
          open={!!delTarget}
          title={`Delete ${delTarget?.type === 'cat' ? 'Category' : 'Product'}?`}
          body={
            delTarget?.type === 'cat'
              ? `"${cats.find(c => c.id === delTarget.id)?.name}" and all its data will be permanently removed.`
              : `"${prods.find(p => p.id === delTarget?.id)?.name}" will be permanently removed from the catalog.`
          }
          onConfirm={() => {
            if (!delTarget) return;
            if (delTarget.type === 'cat') deleteCat(delTarget.id as string);
            else deleteProd(delTarget.id as number);
          }}
          onCancel={() => setDelTarget(null)}
        />

        {/* ── TOASTS ───────────────────────────────────────────────────────── */}
        <ToastBar toasts={toasts} dismiss={dismissToast} />
      </div>
    </>
  );
}
