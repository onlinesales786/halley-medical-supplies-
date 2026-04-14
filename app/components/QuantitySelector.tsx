"use client";

import React, { useState, useEffect } from 'react';

interface QuantitySelectorProps {
  initialQuantity?: number;
  min?: number;
  max?: number;
  onChange?: (quantity: number) => void;
}

const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  initialQuantity = 1,
  min = 1,
  max = 999,
  onChange,
}) => {
  const [quantity, setQuantity] = useState(initialQuantity);

  useEffect(() => {
    setQuantity(initialQuantity);
  }, [initialQuantity]);

  const update = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    setQuantity(clamped);
    onChange?.(clamped);
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        type="button"
        onClick={() => update(quantity - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        -
      </button>
      <input
        type="number"
        value={quantity}
        min={min}
        max={max}
        onChange={(e) => update(parseInt(e.target.value) || min)}
        className="w-16 rounded-md border border-gray-300 text-center shadow-sm focus:border-blue-500 focus:ring-blue-500 py-1"
      />
      <button
        type="button"
        onClick={() => update(quantity + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        +
      </button>
    </div>
  );
};

export default QuantitySelector;
