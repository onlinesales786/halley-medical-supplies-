"use client";

import React from 'react';
import Link from 'next/link';
import { CATEGORY_SLUG_MAP } from '../constants';

interface BreadcrumbsProps {
  category: string;
  productName: string;
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ category, productName }) => {
  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol role="list" className="flex items-center space-x-2 text-sm text-gray-500">
        <li>
          <Link href="/" className="hover:text-gray-700">
            Home
          </Link>
        </li>
        <li>
          <span className="mx-2">/</span>
        </li>
        <li>
          <Link href={`/category/${(CATEGORY_SLUG_MAP as Record<string, string>)[category] ?? category.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-gray-700">
            {category}
          </Link>
        </li>
        <li>
          <span className="mx-2">/</span>
        </li>
        <li className="text-gray-900">
          {productName}
        </li>
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
