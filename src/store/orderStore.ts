import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_PAST_ORDERS } from '@/data/mockData';
import type { OrderRecord, OrderStage, UpiAppId } from '@/types';

interface OrderState {
  orders: OrderRecord[];
  activeOrderId: string | null;
  selectedUpiApp: UpiAppId;
  customUpiHandle: string;
  setSelectedUpiApp: (app: UpiAppId) => void;
  setCustomUpiHandle: (handle: string) => void;
  placeOrder: (order: OrderRecord) => void;
  updateOrderStage: (orderId: string, stage: OrderStage) => void;
  toggleLeaveAtGate: (orderId: string) => void;
  rateOrder: (
    orderId: string,
    rating: number,
    tags: string[],
    feedback: string
  ) => void;
  getActiveOrder: () => OrderRecord | undefined;
  getOrderById: (id: string) => OrderRecord | undefined;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: MOCK_PAST_ORDERS,
      activeOrderId: null,
      selectedUpiApp: 'gpay',
      customUpiHandle: 'utkarsh@okicici',

      setSelectedUpiApp: (app) => set({ selectedUpiApp: app }),
      setCustomUpiHandle: (handle) => set({ customUpiHandle: handle }),

      placeOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders.filter((o) => o.id !== order.id)],
          activeOrderId: order.id,
        })),

      updateOrderStage: (orderId, stage) =>
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderId) return order;
            const etaByStage: Record<OrderStage, number> = {
              confirmed: 24,
              kitchen: 19,
              on_the_way: 9,
              arrived: 0,
              delivered: 0,
            };
            return {
              ...order,
              stage,
              etaMinutes: etaByStage[stage],
              deliveredAt:
                stage === 'delivered' ? new Date().toISOString() : order.deliveredAt,
            };
          }),
          activeOrderId: stage === 'delivered' ? null : state.activeOrderId,
        })),

      toggleLeaveAtGate: (orderId) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? { ...order, leaveAtGate: !order.leaveAtGate }
              : order
          ),
        })),

      rateOrder: (orderId, rating, tags, feedback) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? { ...order, rating, ratingTags: tags, feedback }
              : order
          ),
        })),

      getActiveOrder: () => {
        const { orders, activeOrderId } = get();
        if (activeOrderId) {
          return orders.find((o) => o.id === activeOrderId);
        }
        return orders.find((o) => o.stage !== 'delivered');
      },

      getOrderById: (id) => get().orders.find((o) => o.id === id),
    }),
    {
      name: 'breeze-order-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
