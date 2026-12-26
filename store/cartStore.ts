import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../data/products';

export const MAX_QUANTITY = 20;

export interface CartItem {
  id: string;
  name: string;
  urduName: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (product: Product, quantity?: number) => void;
  /** Puts exactly this many in the bag, without opening it. */
  setItem: (product: Product, quantity: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

const clamp = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, n));

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      setOpen: (isOpen) => set({ isOpen }),
      addItem: ({ id, name, urduName, price, image }, quantity = 1) =>
        set((s) => {
          const current = s.items.find((i) => i.id === id)?.quantity ?? 0;
          const item = { id, name, urduName, price, image, quantity: clamp(current + quantity) };
          return {
            isOpen: true,
            items: current ? s.items.map((i) => (i.id === id ? item : i)) : [...s.items, item],
          };
        }),
      setItem: ({ id, name, urduName, price, image }, quantity) =>
        set((s) => ({
          items: [...s.items.filter((i) => i.id !== id), { id, name, urduName, price, image, quantity: clamp(quantity) }],
        })),
      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      updateQuantity: (id, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, quantity: clamp(quantity) } : i)),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'tibb-e-desi-cart',
      partialize: ({ items }) => ({ items }),
      // The server does not know the bag, so it is loaded after the first render.
      skipHydration: true,
    },
  ),
);

export const countItems = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);
export const sumItems = (items: CartItem[]) => items.reduce((n, i) => n + i.price * i.quantity, 0);
