import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { FilterState } from '@/types';

export type HeroMode = 'editorial' | 'bill_peel' | 'craving_deck';

interface UiState {
  pureVegMode: boolean;
  heroMode: HeroMode;
  recentSearches: string[];
  filters: FilterState;
  toastMessage: string | null;
  setPureVegMode: (enabled: boolean) => void;
  togglePureVegMode: () => void;
  setHeroMode: (mode: HeroMode) => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  setFilters: (partial: Partial<FilterState>) => void;
  resetFilters: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;
}

const DEFAULT_FILTERS: FilterState = {
  sortBy: 'relevance',
  pureVegOnly: false,
  underPrice: null,
  minRating: null,
  maxDeliveryMins: null,
  zeroFeesOnly: false,
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      pureVegMode: false,
      heroMode: 'editorial',
      recentSearches: ['Masala Dosa', 'Dum Biryani', 'Paneer Roll'],
      filters: DEFAULT_FILTERS,
      toastMessage: null,

      setPureVegMode: (enabled) =>
        set((state) => ({
          pureVegMode: enabled,
          filters: { ...state.filters, pureVegOnly: enabled },
        })),

      togglePureVegMode: () =>
        set((state) => {
          const next = !state.pureVegMode;
          return {
            pureVegMode: next,
            filters: { ...state.filters, pureVegOnly: next },
          };
        }),

      setHeroMode: (mode) => set({ heroMode: mode }),

      addRecentSearch: (term) =>
        set((state) => {
          const trimmed = term.trim();
          if (!trimmed) return state;
          const next = [
            trimmed,
            ...state.recentSearches.filter(
              (item) => item.toLowerCase() !== trimmed.toLowerCase()
            ),
          ].slice(0, 8);
          return { recentSearches: next };
        }),

      clearRecentSearches: () => set({ recentSearches: [] }),

      setFilters: (partial) =>
        set((state) => ({
          filters: { ...state.filters, ...partial },
          pureVegMode:
            partial.pureVegOnly !== undefined
              ? partial.pureVegOnly
              : state.pureVegMode,
        })),

      resetFilters: () =>
        set({
          filters: DEFAULT_FILTERS,
          pureVegMode: false,
        }),

      showToast: (message) => set({ toastMessage: message }),
      clearToast: () => set({ toastMessage: null }),
    }),
    {
      name: 'breeze-ui-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        pureVegMode: state.pureVegMode,
        recentSearches: state.recentSearches,
      }),
    }
  )
);
