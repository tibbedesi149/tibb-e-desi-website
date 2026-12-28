import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, Variant } from '../data/products';

export const MAX_QUANTITY = 20;

export interface CartItem {
  id: string;
  /** The choice, for a product that has them */
  variant?: string;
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
  addItem: (product: Product, quantity?: number, variant?: Variant) => void;
  /** Puts exactly this many in the bag, without opening it. */
  setItem: (product: Product, quantity: number, variant?: Variant) => void;
  removeItem: (line: CartItem) => void;
  updateQuantity: (line: CartItem, quantity: number) => void;
  clearCart: () => void;
}

/** Two choices of one product are separate lines in the bag. */
export const lineKey = (i: Pick<CartItem, 'id' | 'variant'>) => `${i.id}/${i.variant ?? ''}`;

const toLine = (p: Product, quantity: number, v: Variant | undefined): CartItem => ({
  id: p.id,
  variant: v?.id,
  name: v ? `${p.name}, ${v.name}` : p.name,
  urduName: p.urduName,
  price: v?.price ?? p.price,
  image: p.image,
  quantity: clamp(quantity),
});

const clamp = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, n));

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      setOpen: (isOpen) => set({ isOpen }),
      addItem: (product, quantity = 1, variant = product.variants[0]) =>
        set((s) => {
          const line = toLine(product, quantity, variant);
          const current = s.items.find((i) => lineKey(i) === lineKey(line));
          if (current) line.quantity = clamp(current.quantity + quantity);
          return {
            isOpen: true,
            items: current ? s.items.map((i) => (i === current ? line : i)) : [...s.items, line],
          };
        }),
      setItem: (product, quantity, variant = product.variants[0]) =>
        set((s) => {
          const line = toLine(product, quantity, variant);
          return { items: [...s.items.filter((i) => lineKey(i) !== lineKey(line)), line] };
        }),
      removeItem: (line) => set((s) => ({ items: s.items.filter((i) => lineKey(i) !== lineKey(line)) })),
      updateQuantity: (line, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (lineKey(i) === lineKey(line) ? { ...i, quantity: clamp(quantity) } : i)),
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
