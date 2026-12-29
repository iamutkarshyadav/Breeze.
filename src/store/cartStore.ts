import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { BillBreakdown, CartItem, Dish } from '@/types';

export interface PendingReplaceItem {
  dish: Dish;
  selectedOptions?: CartItem['selectedOptions'];
}

interface CartState {
  items: CartItem[];
  kitchenId: string | null;
  kitchenName: string | null;
  cookingNotes: string;
  pendingReplace: PendingReplaceItem | null;
  addItem: (
    dish: Dish,
    selectedOptions?: CartItem['selectedOptions']
  ) => 'added' | 'conflict';
  confirmReplaceCart: () => void;
  cancelReplaceCart: () => void;
  incrementItem: (cartKey: string) => void;
  decrementItem: (cartKey: string) => void;
  decrementDish: (dishId: string) => void;
  removeItem: (cartKey: string) => void;
  setCookingNotes: (notes: string) => void;
  replaceWithOrderItems: (items: CartItem[]) => void;
  clearCart: () => void;
  getDishQuantity: (dishId: string) => number;
  getItemCount: () => number;
  getBillBreakdown: () => BillBreakdown;
}

const buildCartKey = (
  dishId: string,
  selectedOptions?: CartItem['selectedOptions']
): string => {
  if (!selectedOptions || selectedOptions.length === 0) return dishId;
  const suffix = selectedOptions
    .map((o) => o.optionId)
    .sort()
    .join('_');
  return `${dishId}__${suffix}`;
};

export const calculateBill = (items: CartItem[]): BillBreakdown => {
  const itemTotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const elsewhereItemTotal = items.reduce(
    (sum, item) => sum + item.elsewhereUnitPrice * item.quantity,
    0
  );

  const hasItems = items.length > 0;
  // Breeze. honest pricing: zero delivery fee, zero platform fee, zero packaging fee
  const deliveryFee = 0;
  const platformFee = 0;
  const packagingFee = 0;
  const gstAmount = hasItems ? Math.max(4, Math.round(itemTotal * 0.05)) : 0;
  const grandTotal = itemTotal + deliveryFee + platformFee + packagingFee + gstAmount;

  // Transparent elsewhere comparison
  const elsewhereDeliveryFee = hasItems ? 42 : 0;
  const elsewherePlatformFee = hasItems ? 10 : 0;
  const elsewherePackagingFee = hasItems ? 20 : 0;
  const elsewhereGstAmount = hasItems
    ? Math.round((elsewhereItemTotal + elsewherePackagingFee) * 0.05)
    : 0;
  const elsewhereGrandTotal =
    elsewhereItemTotal +
    elsewhereDeliveryFee +
    elsewherePlatformFee +
    elsewherePackagingFee +
    elsewhereGstAmount;

  const totalSavings = Math.max(0, elsewhereGrandTotal - grandTotal);

  return {
    itemTotal,
    elsewhereItemTotal,
    deliveryFee,
    elsewhereDeliveryFee,
    platformFee,
    elsewherePlatformFee,
    packagingFee,
    elsewherePackagingFee,
    gstAmount,
    elsewhereGstAmount,
    grandTotal,
    elsewhereGrandTotal,
    totalSavings,
  };
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      kitchenId: null,
      kitchenName: null,
      cookingNotes: '',
      pendingReplace: null,

      addItem: (dish, selectedOptions = []) => {
        const state = get();
        if (state.kitchenId && state.kitchenId !== dish.kitchenId && state.items.length > 0) {
          set({ pendingReplace: { dish, selectedOptions } });
          return 'conflict';
        }

        const cartKey = buildCartKey(dish.id, selectedOptions);
        const optionsDelta = selectedOptions.reduce(
          (sum, opt) => sum + opt.priceDelta,
          0
        );
        const existingIndex = state.items.findIndex((i) => i.cartKey === cartKey);

        if (existingIndex >= 0) {
          const nextItems = [...state.items];
          nextItems[existingIndex] = {
            ...nextItems[existingIndex],
            quantity: nextItems[existingIndex].quantity + 1,
          };
          set({ items: nextItems });
        } else {
          const newItem: CartItem = {
            cartKey,
            dishId: dish.id,
            kitchenId: dish.kitchenId,
            kitchenName: dish.kitchenName,
            name: dish.name,
            unitPrice: dish.price + optionsDelta,
            elsewhereUnitPrice: dish.elsewherePrice + Math.round(optionsDelta * 1.4),
            quantity: 1,
            isVeg: dish.isVeg,
            imageKey: dish.imageKey,
            selectedOptions,
          };
          set({
            items: [...state.items, newItem],
            kitchenId: dish.kitchenId,
            kitchenName: dish.kitchenName,
          });
        }
        return 'added';
      },

      confirmReplaceCart: () => {
        const pending = get().pendingReplace;
        if (!pending) return;
        const { dish, selectedOptions = [] } = pending;
        const cartKey = buildCartKey(dish.id, selectedOptions);
        const optionsDelta = selectedOptions.reduce(
          (sum, opt) => sum + opt.priceDelta,
          0
        );
        set({
          items: [
            {
              cartKey,
              dishId: dish.id,
              kitchenId: dish.kitchenId,
              kitchenName: dish.kitchenName,
              name: dish.name,
              unitPrice: dish.price + optionsDelta,
              elsewhereUnitPrice: dish.elsewherePrice + Math.round(optionsDelta * 1.4),
              quantity: 1,
              isVeg: dish.isVeg,
              imageKey: dish.imageKey,
              selectedOptions,
            },
          ],
          kitchenId: dish.kitchenId,
          kitchenName: dish.kitchenName,
          pendingReplace: null,
        });
      },

      cancelReplaceCart: () => set({ pendingReplace: null }),

      incrementItem: (cartKey) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        })),

      decrementItem: (cartKey) =>
        set((state) => {
          const next = state.items
            .map((item) =>
              item.cartKey === cartKey
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0);
          return {
            items: next,
            kitchenId: next.length > 0 ? state.kitchenId : null,
            kitchenName: next.length > 0 ? state.kitchenName : null,
          };
        }),

      decrementDish: (dishId) => {
        const match = [...get().items].reverse().find((i) => i.dishId === dishId);
        if (match) {
          get().decrementItem(match.cartKey);
        }
      },

      removeItem: (cartKey) =>
        set((state) => {
          const next = state.items.filter((i) => i.cartKey !== cartKey);
          return {
            items: next,
            kitchenId: next.length > 0 ? state.kitchenId : null,
            kitchenName: next.length > 0 ? state.kitchenName : null,
          };
        }),

      setCookingNotes: (notes) => set({ cookingNotes: notes }),

      replaceWithOrderItems: (items) => {
        if (items.length === 0) return;
        set({
          items: items.map((item) => ({ ...item })),
          kitchenId: items[0].kitchenId,
          kitchenName: items[0].kitchenName,
          pendingReplace: null,
        });
      },

      clearCart: () =>
        set({
          items: [],
          kitchenId: null,
          kitchenName: null,
          cookingNotes: '',
          pendingReplace: null,
        }),

      getDishQuantity: (dishId) =>
        get()
          .items.filter((i) => i.dishId === dishId)
          .reduce((sum, i) => sum + i.quantity, 0),

      getItemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      getBillBreakdown: () => calculateBill(get().items),
    }),
    {
      name: 'breeze-cart-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        items: state.items,
        kitchenId: state.kitchenId,
        kitchenName: state.kitchenName,
        cookingNotes: state.cookingNotes,
      }),
    }
  )
);
