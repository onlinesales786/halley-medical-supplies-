'use client';

import { useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductsAddToCart({ productId }: { productId: number }) {
  const { addItem, openCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    await addItem(productId, 1);
    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      onClick={handleClick}
      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
        added
          ? 'bg-green-500 text-white scale-90'
          : 'bg-blue-50 text-blue-500 hover:bg-blue-600 hover:text-white'
      }`}
      aria-label="Add to cart"
    >
      {added ? <Check size={16} strokeWidth={3} /> : <ShoppingCart size={16} />}
    </button>
  );
}
