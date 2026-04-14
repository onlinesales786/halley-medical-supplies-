'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getProductsAction } from '../admin/actions';

interface ProductsContextValue {
  products: any[];
  getProductById: (id: number) => any | undefined;
  isLoading: boolean;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getProductsAction()
      .then((data) => {
        setProducts(data || []);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const getProductById = (id: number) => products.find((p) => p.id === id);

  return (
    <ProductsContext.Provider value={{ products, getProductById, isLoading }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used inside ProductsProvider');
  return ctx;
}
