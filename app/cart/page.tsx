'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { toAED } from '../constants';

export default function CartPage() {
  const { data: session, status } = useSession();
  const checkoutHref = (status === 'loading' || session) ? '/checkout' : '/login?callbackUrl=/checkout';
  const { items, itemCount, updateQuantity, removeItem } = useCart();
  const { getProductById } = useProducts();

  const enriched = items.map((item) => ({
    ...item,
    product: getProductById(item.productId),
  })).filter(item => item.product);

  const subtotalAED = enriched.reduce((sum, { quantity, product }) => {
    if (!product) return sum;
    return sum + parseFloat(toAED(product.price)) * quantity;
  }, 0);

  const shippingAED = subtotalAED > 367 ? 0 : 25;
  const totalAED = subtotalAED + shippingAED;

  if (enriched.length === 0) {
    return (
      <div className="min-h-[60vh] bg-gray-50 flex flex-col items-center justify-center py-20 px-4">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 text-blue-200">
          <ShoppingBag size={48} strokeWidth={1.5} />
        </div>
        <h1 className="text-3xl font-extrabold text-blue-950 mb-4 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
          Your Cart is Empty
        </h1>
        <p className="text-gray-500 mb-8 max-w-md text-center">
          Looks like you haven't added anything to your cart yet. Explore our medical supplies and find what you need.
        </p>
        <Link 
          href="/products" 
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-[0_10px_20px_rgba(37,99,235,0.2)] hover:-translate-y-1"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex items-center gap-3 mb-8">
           <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
             Shopping Cart
           </h1>
           <span className="bg-blue-100 text-blue-700 text-sm font-bold px-3 py-1 rounded-full">
             {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
           </span>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-start">
          
          {/* ── Cart Items List ──────────────────────────────────────────────── */}
          <div className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-8 lg:mb-0">
            <ul className="divide-y divide-gray-100">
              {enriched.map(({ productId, quantity, product }) => {
                if (!product) return null;
                const price = parseFloat(toAED(product.price));
                const lineTotal = price * quantity;

                return (
                  <li key={productId} className="py-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                    {/* Product Image */}
                    <Link href={`/products/${productId}`} className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 bg-gray-50 rounded-2xl border border-gray-100 p-2 hover:border-blue-200 transition-colors">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={120}
                        height={120}
                        className="w-full h-full object-contain mix-blend-multiply"
                        unoptimized
                      />
                    </Link>

                    {/* Details & Actions */}
                    <div className="flex-1 min-w-0 flex flex-col sm:flex-row justify-between w-full gap-4">
                      
                      <div className="flex-1">
                        <Link href={`/products/${productId}`}>
                          <h3 className="text-base sm:text-lg font-bold text-blue-950 hover:text-blue-600 transition-colors leading-tight mb-2">
                            {product.name}
                          </h3>
                        </Link>
                        {product.category && (
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                            {product.category}
                          </p>
                        )}
                        <p className="text-lg font-extrabold text-blue-600" style={{ fontFamily: 'var(--font-sora)' }}>
                          AED {price.toFixed(2)}
                        </p>
                      </div>

                      {/* Controls & Total */}
                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-4">
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                          <button
                            onClick={() => updateQuantity(productId, quantity - 1)}
                            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-white hover:text-blue-600 transition-colors"
                          >
                            <Minus size={16} strokeWidth={2.5} />
                          </button>
                          <span className="w-10 text-center text-sm font-bold text-blue-950 bg-white py-2 border-x border-gray-200">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(productId, quantity + 1)}
                            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:bg-white hover:text-blue-600 transition-colors"
                          >
                            <Plus size={16} strokeWidth={2.5} />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right sm:hidden">
                             <p className="text-sm font-bold text-gray-400 uppercase tracking-tighter">Total</p>
                             <p className="font-extrabold text-blue-950">AED {lineTotal.toFixed(2)}</p>
                          </div>
                          <button
                            onClick={() => removeItem(productId)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            aria-label="Remove"
                            title="Remove item"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </div>

                      {/* Desktop Line Total */}
                      <div className="hidden sm:block text-right min-w-[100px]">
                         <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total</p>
                         <p className="text-xl font-extrabold text-blue-950" style={{ fontFamily: 'var(--font-sora)' }}>
                           AED {lineTotal.toFixed(2)}
                         </p>
                      </div>

                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ── Order Summary ──────────────────────────────────────────────── */}
          <div className="lg:col-span-4 sticky top-28">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                Order Summary
              </h2>
              
              <div className="space-y-4 text-sm mb-6">
                <div className="flex justify-between items-center text-gray-600 font-medium">
                  <span>Subtotal</span>
                  <span className="font-bold text-blue-950">AED {subtotalAED.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-600 font-medium">
                  <span>Shipping</span>
                  <span className="font-bold text-blue-950">
                    {shippingAED === 0 ? (
                      <span className="text-green-500 uppercase tracking-wider text-xs">Free</span>
                    ) : (
                      `AED ${shippingAED.toFixed(2)}`
                    )}
                  </span>
                </div>
                
                {shippingAED > 0 && (
                   <div className="bg-blue-50/50 rounded-xl p-3 mt-2 border border-blue-100/50">
                      <p className="text-xs text-blue-600 font-medium flex items-center gap-1.5">
                         <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                         Add AED {(367 - subtotalAED).toFixed(2)} more for free delivery!
                      </p>
                   </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-6 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-base font-bold text-blue-950 uppercase tracking-widest">Total</span>
                  <span className="text-3xl font-extrabold text-blue-600" style={{ fontFamily: 'var(--font-sora)' }}>
                    AED {totalAED.toFixed(2)}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 text-right">Includes VAT where applicable</p>
              </div>

              <Link
                href={checkoutHref}
                className="w-full group flex items-center justify-center gap-2 bg-blue-950 hover:bg-blue-800 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 shadow-[0_10px_20px_rgba(12,25,41,0.15)] hover:shadow-[0_15px_30px_rgba(12,25,41,0.25)] hover:-translate-y-1"
              >
                Proceed to Checkout
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <div className="mt-6 flex items-center justify-center gap-4 text-gray-400">
                 {/* Dummy secure payment icons */}
                 <div className="flex gap-2">
                    <div className="w-8 h-5 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-[8px] font-bold text-gray-500">VISA</div>
                    <div className="w-8 h-5 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-[8px] font-bold text-gray-500">MC</div>
                    <div className="w-8 h-5 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-[8px] font-bold text-gray-500">AMEX</div>
                 </div>
              </div>
            </div>
            
            <Link href="/products" className="mt-6 text-sm font-bold text-blue-500 hover:text-blue-700 flex items-center justify-center gap-1 transition-colors">
              <ArrowRight size={16} className="rotate-180" />
              Continue Shopping
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
