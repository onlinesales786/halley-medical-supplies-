'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import { useSession } from 'next-auth/react';

const STORAGE_KEY = 'hms_cart';

export interface CartItem {
  id?: string;           // server-side UUID (only for logged-in users)
  productId: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const hasMerged = useRef(false);
  const previousUserId = useRef<string | null>(null);

  // ─── Load cart on mount / session change ────────────────────────────────────
  useEffect(() => {
    if (status === 'loading') return;

    if (session?.user?.id) {
      const currentUserId = session.user.id;

      // Detect a fresh login (user id changed from null to something)
      const justLoggedIn = previousUserId.current === null && currentUserId !== null;
      previousUserId.current = currentUserId;

      if (justLoggedIn && !hasMerged.current) {
        hasMerged.current = true;
        // Merge guest cart then load server cart
        const raw = localStorage.getItem(STORAGE_KEY);
        const guestItems: CartItem[] = raw ? JSON.parse(raw) : [];

        fetch('/api/cart/merge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: guestItems }),
        })
          .then((r) => r.json())
          .then(({ items: serverItems, error }) => {
            if (error) {
              console.error('Failed to merge cart:', error);
            }
            if (serverItems) {
              setItems(serverItems.map((i: { id: string; product_id: number; quantity: number }) => ({
                id: i.id,
                productId: i.product_id,
                quantity: i.quantity,
              })));
              localStorage.removeItem(STORAGE_KEY);
            }
          })
          .catch(console.error);
      } else if (!justLoggedIn) {
        // Already logged in — just load server cart
        fetch('/api/cart')
          .then((r) => r.json())
          .then(({ items: serverItems }) => {
            if (serverItems) {
              setItems(serverItems.map((i: { id: string; product_id: number; quantity: number }) => ({
                id: i.id,
                productId: i.product_id,
                quantity: i.quantity,
              })));
            }
          })
          .catch(console.error);
      }
    } else {
      // Guest — load from localStorage
      previousUserId.current = null;
      hasMerged.current = false;
      const raw = localStorage.getItem(STORAGE_KEY);
      setItems(raw ? JSON.parse(raw) : []);
    }
  }, [session, status]);

  // ─── Persist guest cart to localStorage ────────────────────────────────────
  const saveGuestCart = useCallback((newItems: CartItem[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
  }, []);

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  const setFromServer = (serverItems: Array<{ id: string; product_id: number; quantity: number }>) => {
    setItems(serverItems.map((i) => ({
      id: i.id,
      productId: i.product_id,
      quantity: i.quantity,
    })));
  };

  // ─── Add item ────────────────────────────────────────────────────────────────
  const addItem = useCallback(async (productId: number, quantity = 1) => {
    if (session?.user?.id) {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      const { items: serverItems } = await res.json();
      setFromServer(serverItems);
    } else {
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        const next = existing
          ? prev.map((i) =>
              i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
            )
          : [...prev, { productId, quantity }];
        saveGuestCart(next);
        return next;
      });
    }
  }, [session, saveGuestCart]);

  // ─── Remove item ─────────────────────────────────────────────────────────────
  const removeItem = useCallback(async (productId: number) => {
    if (session?.user?.id) {
      const item = items.find((i) => i.productId === productId);
      if (!item?.id) return;
      const res = await fetch(`/api/cart/${item.id}`, { method: 'DELETE' });
      const { items: serverItems } = await res.json();
      setFromServer(serverItems);
    } else {
      setItems((prev) => {
        const next = prev.filter((i) => i.productId !== productId);
        saveGuestCart(next);
        return next;
      });
    }
  }, [session, items, saveGuestCart]);

  // ─── Update quantity ──────────────────────────────────────────────────────────
  const updateQuantity = useCallback(async (productId: number, quantity: number) => {
    if (quantity < 1) {
      await removeItem(productId);
      return;
    }

    if (session?.user?.id) {
      const item = items.find((i) => i.productId === productId);
      if (!item?.id) return;
      const res = await fetch(`/api/cart/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      const { items: serverItems } = await res.json();
      setFromServer(serverItems);
    } else {
      setItems((prev) => {
        const next = prev.map((i) =>
          i.productId === productId ? { ...i, quantity } : i
        );
        saveGuestCart(next);
        return next;
      });
    }
  }, [session, items, removeItem, saveGuestCart]);

  // ─── Clear cart ───────────────────────────────────────────────────────────────
  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
