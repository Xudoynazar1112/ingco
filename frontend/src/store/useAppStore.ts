import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Language, Product, ThemeMode, User } from '../types';

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;

  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  activeCategory: string;
  setActiveCategory: (slug: string) => void;

  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  updateCartQty: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;

  favoriteIds: number[];
  favoriteProducts: Product[];
  toggleFavorite: (product: Product) => void;

  recentSearches: string[];
  addRecentSearch: (q: string) => void;

  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'uz',
      setLanguage: (language) => set({ language }),

      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),

      activeCategory: 'all',
      setActiveCategory: (activeCategory) => set({ activeCategory }),

      cart: [],
      addToCart: (product, qty = 1) => {
        const cart = [...get().cart];
        const idx = cart.findIndex((i) => i.product.id === product.id);
        if (idx >= 0) {
          cart[idx] = { ...cart[idx], quantity: cart[idx].quantity + qty };
        } else {
          cart.push({ product, quantity: qty });
        }
        set({ cart });
      },
      updateCartQty: (productId, qty) => {
        if (qty <= 0) {
          set({ cart: get().cart.filter((i) => i.product.id !== productId) });
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.product.id === productId ? { ...i, quantity: qty } : i
          ),
        });
      },
      removeFromCart: (productId) =>
        set({ cart: get().cart.filter((i) => i.product.id !== productId) }),
      clearCart: () => set({ cart: [] }),

      favoriteIds: [],
      favoriteProducts: [],
      toggleFavorite: (product) => {
        const exists = get().favoriteIds.includes(product.id);
        if (exists) {
          set({
            favoriteIds: get().favoriteIds.filter((id) => id !== product.id),
            favoriteProducts: get().favoriteProducts.filter((p) => p.id !== product.id),
          });
        } else {
          set({
            favoriteIds: [...get().favoriteIds, product.id],
            favoriteProducts: [product, ...get().favoriteProducts],
          });
        }
      },

      recentSearches: ['Perforator', 'Bolgarka', 'Lazer', 'Shurupovert'],
      addRecentSearch: (q) => {
        const trimmed = q.trim();
        if (!trimmed) return;
        const next = [
          trimmed,
          ...get().recentSearches.filter((x) => x.toLowerCase() !== trimmed.toLowerCase()),
        ].slice(0, 6);
        set({ recentSearches: next });
      },

      user: null,
      accessToken: null,
      refreshToken: null,
      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken }),
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    {
      name: 'ingco-store-v1',
      version: 1,
      migrate: (saved) => {
        const { variant, marketTheme, ...state } = saved as AppState & { variant?: string; marketTheme?: ThemeMode };
        if (variant === 'v2' && marketTheme) state.theme = marketTheme;
        return state;
      },
    }
  )
);
