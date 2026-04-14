'use client';

import { useState, useRef, useEffect } from 'react';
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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      await addItem(productId, quantity);
      setAdded(true);
      openCart();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setAdded(false), 2000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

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
        disabled={loading || added}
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
