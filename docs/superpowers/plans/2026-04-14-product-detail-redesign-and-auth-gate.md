# Product Detail Redesign & Checkout Auth Gate — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `/products/[id]` with a sticky buy panel + scrollable content, and block unauthenticated users from reaching checkout.

**Architecture:** The product detail page is split into a server component (data fetch) and two new client components (`ImageGallery`, `BuyPanel`). The auth gate is a three-point change — two Link `href` conditionals in the cart UI, and one `useEffect` redirect in the checkout page.

**Tech Stack:** Next.js 14 App Router, React, Tailwind CSS, next-auth `useSession`, Supabase, Lucide React icons

---

## File Map

| Action | File | Purpose |
|--------|------|---------|
| Modify | `app/components/CartSidebar.tsx` | Redirect to `/login` if unauthenticated |
| Modify | `app/cart/page.tsx` | Redirect to `/login` if unauthenticated |
| Modify | `app/checkout/page.tsx` | `useEffect` redirect if unauthenticated |
| Create | `app/products/[id]/ImageGallery.tsx` | Client component — main image + thumbnail strip |
| Create | `app/products/[id]/BuyPanel.tsx` | Client component — sticky right panel (price, qty, add to cart) |
| Modify | `app/products/[id]/page.tsx` | Replace old layout with new split layout using the two new components |

---

## Task 1: Auth gate — CartSidebar

**Files:**
- Modify: `app/components/CartSidebar.tsx`

- [ ] **Step 1: Add `useSession` and compute checkout href**

In `app/components/CartSidebar.tsx`, update the import line and destructure the session:

```tsx
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { useSession } from 'next-auth/react';
import { toAED } from '../constants';
```

At the top of the component function body (after the existing destructures), add:

```tsx
const { data: session } = useSession();
const checkoutHref = session ? '/checkout' : '/login?callbackUrl=/checkout';
```

- [ ] **Step 2: Use `checkoutHref` on the Proceed to Checkout link**

Find the `<Link href="/checkout" ...>Proceed to Checkout</Link>` block (around line 159) and change `href`:

```tsx
<Link
  href={checkoutHref}
  onClick={closeCart}
  className="flex items-center justify-center w-full py-3.5 text-white font-bold rounded-xl text-sm transition-all duration-200 hover:opacity-90 hover:-translate-y-px"
  style={{ background: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}
>
  Proceed to Checkout
</Link>
```

- [ ] **Step 3: Verify manually**

1. Open the app as a guest (logged out), add any item to cart, open the cart sidebar
2. Click "Proceed to Checkout"
3. Expected: browser navigates to `/login?callbackUrl=/checkout`
4. Log in — expected: redirected back to `/checkout`

- [ ] **Step 4: Commit**

```bash
git add app/components/CartSidebar.tsx
git commit -m "feat: redirect unauthenticated users to login from cart sidebar"
```

---

## Task 2: Auth gate — Cart page

**Files:**
- Modify: `app/cart/page.tsx`

- [ ] **Step 1: Add `useSession` import and compute checkout href**

In `app/cart/page.tsx`, add the import:

```tsx
import { useSession } from 'next-auth/react';
```

Inside the `CartPage` component, after the existing destructures, add:

```tsx
const { data: session } = useSession();
const checkoutHref = session ? '/checkout' : '/login?callbackUrl=/checkout';
```

- [ ] **Step 2: Apply `checkoutHref` to the Proceed to Checkout button**

Find the `<Link href="/checkout" ...>Proceed to Checkout` block (around line 199) and change `href`:

```tsx
<Link
  href={checkoutHref}
  className="w-full group flex items-center justify-center gap-2 bg-blue-950 hover:bg-blue-800 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 shadow-[0_10px_20px_rgba(12,25,41,0.15)] hover:shadow-[0_15px_30px_rgba(12,25,41,0.25)] hover:-translate-y-1"
>
  Proceed to Checkout
  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
</Link>
```

- [ ] **Step 3: Verify manually**

1. As a guest, navigate to `/cart` with items in the cart
2. Click "Proceed to Checkout"
3. Expected: redirected to `/login?callbackUrl=/checkout`

- [ ] **Step 4: Commit**

```bash
git add app/cart/page.tsx
git commit -m "feat: redirect unauthenticated users to login from cart page"
```

---

## Task 3: Auth gate — Checkout page redirect

**Files:**
- Modify: `app/checkout/page.tsx`

- [ ] **Step 1: Add redirect effect for unauthenticated users**

`app/checkout/page.tsx` already imports `useSession` and `useRouter`. Find the block near the top of the component where `router.push('/cart')` is called for empty carts. Add a new `useEffect` directly above it:

```tsx
// Redirect unauthenticated users to login
useEffect(() => {
  if (status === 'unauthenticated') {
    router.push('/login?callbackUrl=/checkout');
  }
}, [status, router]);
```

Also add a loading guard so the page doesn't flash before the session resolves. Find the existing empty-cart redirect block:

```tsx
// Redirect to cart if empty
if (enriched.length === 0 && !isSuccess) {
  if (typeof window !== 'undefined') {
    router.push('/cart');
  }
  return null;
}
```

Add a session loading guard directly above it:

```tsx
// Wait for session to resolve before rendering
if (status === 'loading') return null;
```

- [ ] **Step 2: Verify manually**

1. While logged out, navigate directly to `http://localhost:3000/checkout`
2. Expected: immediately redirected to `/login?callbackUrl=/checkout`
3. Log in — expected: returned to `/checkout`

- [ ] **Step 3: Commit**

```bash
git add app/checkout/page.tsx
git commit -m "feat: guard checkout page against unauthenticated access"
```

---

## Task 4: Create ImageGallery client component

**Files:**
- Create: `app/products/[id]/ImageGallery.tsx`

- [ ] **Step 1: Create the file**

Create `app/products/[id]/ImageGallery.tsx` with this full content:

```tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

interface ImageGalleryProps {
  image: string;
  name: string;
  isNew: boolean;
}

export default function ImageGallery({ image, name, isNew }: ImageGalleryProps) {
  const [current, setCurrent] = useState(0);
  // Currently one image per product — thumbnails repeat the same image
  const images = [image, image, image];

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="relative w-full aspect-square max-h-[480px] bg-gradient-to-br from-blue-50 to-sky-100 rounded-2xl overflow-hidden border border-gray-100">
        <Image
          src={images[current]}
          alt={name}
          fill
          className="object-contain p-8"
          unoptimized
        />

        {/* Arrows */}
        <button
          onClick={() => setCurrent((c) => (c - 1 + images.length) % images.length)}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm border border-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
          aria-label="Previous image"
        >
          <ChevronLeft size={18} strokeWidth={2.5} />
        </button>
        <button
          onClick={() => setCurrent((c) => (c + 1) % images.length)}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm border border-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
          aria-label="Next image"
        >
          <ChevronRight size={18} strokeWidth={2.5} />
        </button>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 bg-green-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            <svg width="8" height="8" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
              <path d="M20 6L9 17l-5-5"/>
            </svg>
            In Stock
          </span>
        </div>
        {isNew && (
          <span className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            New Arrival
          </span>
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex gap-3">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-gray-50 flex-shrink-0 transition-all ${
              current === i
                ? 'border-blue-500 ring-2 ring-blue-100'
                : 'border-gray-100 hover:border-blue-300'
            }`}
          >
            <Image
              src={img}
              alt={`${name} view ${i + 1}`}
              width={64}
              height={64}
              className="w-full h-full object-contain p-1"
              unoptimized
            />
          </button>
        ))}
        {/* Placeholder "add image" slot — visual only */}
        <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300 flex-shrink-0">
          <Plus size={18} />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

```bash
cd "C:/Users/Mouffaq/Desktop/programming/HMS/hms"
npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors relating to `ImageGallery.tsx`

- [ ] **Step 3: Commit**

```bash
git add app/products/[id]/ImageGallery.tsx
git commit -m "feat: add ImageGallery client component for product detail page"
```

---

## Task 5: Create BuyPanel client component

**Files:**
- Create: `app/products/[id]/BuyPanel.tsx`

- [ ] **Step 1: Create the file**

Create `app/products/[id]/BuyPanel.tsx` with this full content:

```tsx
'use client';

import { useState } from 'react';
import {
  ShoppingCart, Heart, Minus, Plus, Truck,
  Calendar, RefreshCw, Lock, ShieldCheck, Activity,
  Loader2, Check
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { toAED } from '../../constants';

interface BuyPanelProps {
  productId: number;
  name: string;
  price: string;
  category: string;
  rating: number;
  reviews: number;
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill={star <= Math.round(rating) ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
          strokeWidth="2"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function BuyPanel({ productId, name, price, category, rating, reviews }: BuyPanelProps) {
  const { addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async () => {
    setLoading(true);
    await addItem(productId, quantity);
    setLoading(false);
    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 2000);
  };

  const priceAED = parseFloat(toAED(price));
  const subtotalAED = (priceAED * quantity).toFixed(2);

  return (
    <div className="sticky top-6 flex flex-col gap-0">

      {/* Category + name + rating */}
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600 mb-2">
        {category}
      </p>
      <h1 className="text-xl font-extrabold text-blue-950 leading-snug mb-3" style={{ fontFamily: 'var(--font-sora)' }}>
        {name}
      </h1>
      <div className="flex items-center gap-2 mb-5">
        <StarRow rating={rating} />
        <span className="text-xs font-bold text-gray-700">{rating.toFixed(1)}</span>
        <span className="text-xs text-gray-400">· {reviews.toLocaleString()} reviews</span>
      </div>

      {/* Price */}
      <div className="mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Price</p>
        <p className="text-3xl font-extrabold text-blue-600 leading-none" style={{ fontFamily: 'var(--font-sora)' }}>
          AED {priceAED.toFixed(2)}
        </p>
        <p className="text-[10px] text-gray-400 mt-1">Includes VAT where applicable</p>
      </div>

      {/* Stock badge */}
      <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full mb-5 self-start">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        In Stock — Ready to ship
      </div>

      <div className="h-px bg-gray-100 mb-5" />

      {/* Quantity */}
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Quantity</p>
      <div className="flex items-center mb-4 bg-gray-50 border border-gray-200 rounded-xl overflow-hidden w-fit">
        <button
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          aria-label="Decrease quantity"
        >
          <Minus size={14} strokeWidth={2.5} />
        </button>
        <span className="w-11 text-center text-sm font-bold text-blue-950 border-x border-gray-200 py-2">
          {quantity}
        </span>
        <button
          onClick={() => setQuantity((q) => q + 1)}
          className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          aria-label="Increase quantity"
        >
          <Plus size={14} strokeWidth={2.5} />
        </button>
      </div>

      {quantity > 1 && (
        <p className="text-xs text-gray-500 mb-3 -mt-2">
          Subtotal: <span className="font-bold text-blue-950">AED {subtotalAED}</span>
        </p>
      )}

      {/* Add to Cart */}
      <button
        onClick={handleAddToCart}
        disabled={loading}
        className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold mb-3 transition-all duration-200 ${
          added
            ? 'bg-green-600 text-white'
            : 'bg-blue-950 hover:bg-blue-800 text-white disabled:bg-blue-300'
        }`}
      >
        {loading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : added ? (
          <><Check size={18} strokeWidth={3} /> Added to Cart!</>
        ) : (
          <><ShoppingCart size={18} /> Add to Cart</>
        )}
      </button>

      {/* Wishlist */}
      <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-gray-600 bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-colors mb-5">
        <Heart size={16} />
        Save to Wishlist
      </button>

      {/* Delivery info */}
      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex flex-col gap-3 mb-5">
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Truck size={14} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-blue-950">Free delivery</p>
            <p className="text-xs text-gray-500">On orders over AED 367</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
            <Calendar size={14} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-blue-950">Get it by Dec 6</p>
            <p className="text-xs text-gray-500">Order in 22h 39m</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
            <RefreshCw size={14} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-blue-950">30-day returns</p>
            <p className="text-xs text-gray-500">Easy hassle-free returns</p>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
          <Lock size={16} className="text-gray-500" />
          <p className="text-[9px] font-bold text-gray-500 leading-tight">Secure<br/>Payment</p>
        </div>
        <div className="flex flex-col items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
          <ShieldCheck size={16} className="text-gray-500" />
          <p className="text-[9px] font-bold text-gray-500 leading-tight">100%<br/>Authentic</p>
        </div>
        <div className="flex flex-col items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
          <Activity size={16} className="text-gray-500" />
          <p className="text-[9px] font-bold text-gray-500 leading-tight">Medical<br/>Grade</p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

```bash
cd "C:/Users/Mouffaq/Desktop/programming/HMS/hms"
npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors relating to `BuyPanel.tsx`

- [ ] **Step 3: Commit**

```bash
git add app/products/[id]/BuyPanel.tsx
git commit -m "feat: add BuyPanel client component for product detail page"
```

---

## Task 6: Rewrite the product detail page layout

**Files:**
- Modify: `app/products/[id]/page.tsx`

- [ ] **Step 1: Replace the entire file content**

Replace `app/products/[id]/page.tsx` with:

```tsx
import { supabaseAdmin } from '../../lib/supabase';
import { toAED } from '../../constants';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import RecommendedProducts from '../../components/RecommendedProducts';
import ImageGallery from './ImageGallery';
import BuyPanel from './BuyPanel';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: dbProduct } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('id', parseInt(id))
    .single();

  if (!dbProduct) notFound();

  const product = {
    id: dbProduct.id,
    name: dbProduct.name,
    description: dbProduct.description || '',
    price: dbProduct.price,
    image: dbProduct.image || '',
    category: dbProduct.category || '',
    rating: Number(dbProduct.rating) || 4.5,
    reviews: dbProduct.reviews || 0,
    isNew: dbProduct.is_new || false,
  };

  const specEntries = Object.entries(dbProduct.specifications || {});

  const features = [
    'High-quality medical grade material for professional use',
    'Ergonomic design for extended comfortable use',
    'Durable and long-lasting construction',
    'Easy to clean and maintain',
    'Meets international safety standards',
  ];

  const reviews = [
    { name: 'John Doe', date: 'November 20, 2025', rating: 5, text: 'This product exceeded my expectations! The quality is superb, and it arrived quickly. Highly recommended for anyone looking for reliable medical supplies.' },
    { name: 'Jane Smith', date: 'November 18, 2025', rating: 4, text: 'Good product, does what it\'s supposed to. Shipping was a bit slow, but the item itself is solid.' },
    { name: 'Ahmed Al-Fahim', date: 'November 22, 2025', rating: 5, text: 'Excellent quality and fast delivery. Very happy with my purchase. Will definitely buy again.' },
  ];

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        <Breadcrumbs category={product.category} productName={product.name} />

        {/* ── Split layout ─────────────────────────────────────────────── */}
        <div className="mt-6 flex flex-col lg:flex-row gap-10 items-start">

          {/* LEFT — scrollable */}
          <div className="flex-1 min-w-0">

            <ImageGallery image={product.image} name={product.name} isNew={product.isNew} />

            {/* Description */}
            <section className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" fill="none" stroke="#3b82f6" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950">Description</h2>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
            </section>

            {/* Specifications */}
            {specEntries.length > 0 && (
              <section className="mt-10 pt-8 border-t border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                    <svg width="16" height="16" fill="none" stroke="#22c55e" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/>
                    </svg>
                  </div>
                  <h2 className="text-lg font-extrabold text-blue-950">Specifications</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                      <span className="text-xs font-semibold text-gray-500">{key}</span>
                      <span className="text-xs font-bold text-blue-950">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Features */}
            <section className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" fill="none" stroke="#ca8a04" strokeWidth="2" viewBox="0 0 24 24">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950">Key Features</h2>
              </div>
              <ul className="flex flex-col gap-3">
                {features.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={11} className="text-green-600" strokeWidth={3} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            {/* Customer Reviews */}
            <section className="mt-10 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" fill="none" stroke="#a855f7" strokeWidth="2" viewBox="0 0 24 24">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <h2 className="text-lg font-extrabold text-blue-950">Customer Reviews</h2>
              </div>

              {/* Rating summary */}
              <div className="flex items-center gap-6 bg-gray-50 border border-gray-100 rounded-2xl p-5 mb-6">
                <div className="text-center flex-shrink-0">
                  <p className="text-5xl font-extrabold text-blue-950 leading-none">{product.rating.toFixed(1)}</p>
                  <div className="flex justify-center gap-0.5 mt-2 mb-1">
                    {[1,2,3,4,5].map((s) => (
                      <svg key={s} width="14" height="14" viewBox="0 0 24 24"
                        fill={s <= Math.round(product.rating) ? '#f59e0b' : 'none'}
                        stroke="#f59e0b" strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400">{product.reviews} reviews</p>
                </div>
                <div className="flex-1 flex flex-col gap-1.5">
                  {[5,4,3,2,1].map((star) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 w-6 text-right">{star}★</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full"
                          style={{ width: star === 5 ? '78%' : star === 4 ? '15%' : star === 3 ? '5%' : star === 2 ? '2%' : '0%' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review cards */}
              <div className="flex flex-col gap-4">
                {reviews.map((r, i) => (
                  <div key={i} className="border border-gray-100 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-blue-950">{r.name}</p>
                        <p className="text-xs text-gray-400">{r.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5 mb-2">
                      {[1,2,3,4,5].map((s) => (
                        <svg key={s} width="12" height="12" viewBox="0 0 24 24"
                          fill={s <= r.rating ? '#f59e0b' : 'none'}
                          stroke="#f59e0b" strokeWidth="2">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            </section>

          </div>{/* /left */}

          {/* RIGHT — sticky buy panel */}
          <div className="w-full lg:w-[300px] xl:w-[320px] flex-shrink-0">
            <BuyPanel
              productId={product.id}
              name={product.name}
              price={product.price}
              category={product.category}
              rating={product.rating}
              reviews={product.reviews}
            />
          </div>

        </div>{/* /split layout */}

      </div>

      {/* Recommended products */}
      <RecommendedProducts />
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

```bash
cd "C:/Users/Mouffaq/Desktop/programming/HMS/hms"
npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors

- [ ] **Step 3: Verify in browser**

1. Navigate to any product detail page e.g. `http://localhost:3000/products/1`
2. Check desktop view: image gallery on left, sticky buy panel on right
3. Scroll down: left side scrolls through Description → Specs → Features → Reviews, right panel stays fixed
4. Check mobile view (resize to < 1024px): layout should stack vertically

- [ ] **Step 4: Commit**

```bash
git add app/products/[id]/page.tsx
git commit -m "feat: redesign product detail page with split layout and sticky buy panel"
```

---

## Self-Review

**Spec coverage:**
- Auth gate on CartSidebar → Task 1 ✓
- Auth gate on Cart page → Task 2 ✓
- Auth gate on Checkout direct URL → Task 3 ✓
- ImageGallery component → Task 4 ✓
- BuyPanel sticky panel → Task 5 ✓
- Full page layout rewrite → Task 6 ✓

**Placeholder scan:** No TBDs. All code blocks are complete.

**Type consistency:**
- `ImageGallery` receives `{ image, name, isNew }` — matches Task 6 usage `<ImageGallery image={product.image} name={product.name} isNew={product.isNew} />`
- `BuyPanel` receives `{ productId, name, price, category, rating, reviews }` — matches Task 6 usage
- `toAED` imported from `../../constants` in `BuyPanel` — same path used throughout the codebase
- `useCart` imported from `../../context/CartContext` in `BuyPanel` — correct relative path from `app/products/[id]/`
