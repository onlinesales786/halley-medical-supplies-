'use client';

import { useState } from 'react';
import { ShoppingCart, Loader2 } from 'lucide-react';
import QuantitySelector from './QuantitySelector';
import { useCart } from '../context/CartContext';

interface AddToCartSectionProps {
  productId: number;
}

export default function AddToCartSection({ productId }: AddToCartSectionProps) {
  const { addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async () => {
    setLoading(true);
    await addItem(productId, quantity);
    setLoading(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    openCart();
  };

  return (
    <div className="mt-8 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Quantity</label>
        <QuantitySelector initialQuantity={1} onChange={setQuantity} />
      </div>
      <button
        onClick={handleAddToCart}
        disabled={loading}
        className={`flex w-full items-center justify-center gap-2 rounded-xl px-8 py-4 text-lg font-bold transition-all duration-200 ${
          added
            ? 'bg-green-600 text-white'
            : 'bg-blue-700 hover:bg-blue-800 text-white disabled:bg-blue-400'
        }`}
      >
        {loading ? (
          <Loader2 size={20} className="animate-spin" />
        ) : added ? (
          '✓ Added to Cart!'
        ) : (
          <>
            <ShoppingCart size={20} />
            Add to Cart
          </>
        )}
      </button>
    </div>
  );
}
