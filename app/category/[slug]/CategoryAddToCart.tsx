'use client';

import { useState } from 'react';
import { useCart } from '../../context/CartContext';

export default function CategoryAddToCart({ productId }: { productId: number }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    await addItem(productId, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      onClick={handleAdd}
      className={`w-full py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
        added ? 'bg-green-600 text-white' : 'bg-blue-700 hover:bg-blue-800 text-white'
      }`}
    >
      {added ? '✓ Added!' : 'Add to Cart'}
    </button>
  );
}
