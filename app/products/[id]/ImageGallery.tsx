'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Plus, Check } from 'lucide-react';

interface ImageGalleryProps {
  image: string;
  name: string;
  isNew: boolean;
  inStock: boolean;
}

export default function ImageGallery({ image, name, isNew, inStock }: ImageGalleryProps) {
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
          {inStock && (
            <span className="inline-flex items-center gap-1.5 bg-green-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
              <Check size={8} strokeWidth={3} />
              In Stock
            </span>
          )}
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
            aria-label={`View ${name} image ${i + 1}`}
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
        <div aria-hidden="true" className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300 flex-shrink-0">
          <Plus size={18} />
        </div>
      </div>
    </div>
  );
}
