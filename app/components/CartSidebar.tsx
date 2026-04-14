'use client';

import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { useSession } from 'next-auth/react';
import { toAED } from '../constants';

export default function CartSidebar() {
  const { items, isOpen, closeCart, updateQuantity, removeItem } = useCart();
  const { getProductById } = useProducts();
  const { data: session, status } = useSession();
  const checkoutHref = (status === 'loading' || session) ? '/checkout' : '/login?callbackUrl=/checkout';

  const enriched = items.map((item) => ({
    ...item,
    product: getProductById(item.productId),
  }));

  const subtotalAED = enriched.reduce((sum, { productId, quantity, product }) => {
    if (!product) return sum;
    return sum + parseFloat(toAED(product.price)) * quantity;
  }, 0);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeCart}
      />

      {/* Sidebar panel */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-[420px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag style={{ color: 'var(--c-navy)' }} size={20} />
            <h2 className="text-lg font-bold" style={{ color: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}>Your Cart</h2>
            {items.length > 0 && (
              <span className="text-sm text-gray-500">({items.length} {items.length === 1 ? 'item' : 'items'})</span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {enriched.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <ShoppingBag className="text-gray-200" size={64} />
              <div>
                <p className="text-gray-500 font-medium">Your cart is empty</p>
                <p className="text-gray-400 text-sm mt-1">Add some products to get started</p>
              </div>
              <button
                onClick={closeCart}
                className="mt-2 px-6 py-2.5 text-white rounded-lg text-sm font-semibold transition-colors"
                style={{ background: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 space-y-1">
              {enriched.map(({ productId, quantity, product }) => {
                if (!product) return null;
                return (
                  <li key={productId} className="py-4 flex gap-4">
                    {/* Image */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={64}
                        height={64}
                        className="object-cover w-full h-full"
                        unoptimized
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${productId}`}
                        onClick={closeCart}
                        className="text-sm font-semibold line-clamp-2 leading-snug hover:opacity-80 transition-opacity"
                        style={{ color: 'var(--c-text)' }}
                      >
                        {product.name}
                      </Link>
                      <p className="font-bold text-sm mt-1" style={{ color: 'var(--c-accent)' }}>
                        AED {toAED(product.price)}
                      </p>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(productId, quantity - 1)}
                            className="px-2.5 py-1 text-gray-500 hover:bg-gray-100 transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-3 py-1 text-sm font-semibold text-gray-800 min-w-[2rem] text-center border-x border-gray-200">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(productId, quantity + 1)}
                            className="px-2.5 py-1 text-gray-500 hover:bg-gray-100 transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(productId)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Line total */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-gray-900">
                        AED {(parseFloat(toAED(product.price)) * quantity).toFixed(2)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {enriched.length > 0 && (
          <div className="border-t border-gray-100 px-6 py-5 space-y-3 bg-gray-50">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-600 font-medium">Subtotal</span>
              <span className="text-xl font-bold text-gray-900">
                AED {subtotalAED.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-2">Shipping and taxes calculated at checkout</p>
            
            <Link
              href={checkoutHref}
              onClick={closeCart}
              className="flex items-center justify-center w-full py-3.5 text-white font-bold rounded-xl text-sm transition-all duration-200 hover:opacity-90 hover:-translate-y-px"
              style={{ background: 'var(--c-navy)', fontFamily: 'var(--font-sora)' }}
            >
              Proceed to Checkout
            </Link>
            
            <Link
              href="/cart"
              onClick={closeCart}
              className="flex items-center justify-center w-full py-3 text-sm font-bold text-blue-600 bg-white border border-blue-100 rounded-xl hover:bg-blue-50 transition-colors"
            >
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
