import { MOCK_PAST_ORDERS } from '@/data/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { OrderRecord, OrderStage } from '@/types';

export const orderService = {
  async createOrder(order: OrderRecord): Promise<OrderRecord> {
    if (isSupabaseConfigured && supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from('orders')
        .insert({
          display_code: order.displayCode,
          user_id: user?.id ?? null,
          kitchen_id: order.kitchenId,
          kitchen_name: order.kitchenName,
          kitchen_area: order.kitchenArea,
          items: order.items,
          bill: order.bill,
          address: order.address,
          payment_method: order.paymentMethod,
          upi_handle: order.upiHandle,
          stage: order.stage,
          eta_minutes: order.etaMinutes,
          delivery_pin: order.deliveryPin,
          rider_name: order.riderName,
          rider_phone_masked: order.riderPhoneMasked,
          rider_vehicle: order.riderVehicle,
          leave_at_gate: order.leaveAtGate,
          invoice_number: order.invoiceNumber,
        })
        .select('*')
        .single();

      if (!error && data) {
        return { ...order, id: data.id };
      }
    }
    return order;
  },

  async getOrders(): Promise<OrderRecord[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          displayCode: row.display_code,
          kitchenId: row.kitchen_id,
          kitchenName: row.kitchen_name,
          kitchenArea: row.kitchen_area,
          items: row.items,
          bill: row.bill,
          address: row.address,
          paymentMethod: row.payment_method,
          upiHandle: row.upi_handle,
          stage: row.stage as OrderStage,
          etaMinutes: row.eta_minutes,
          deliveryPin: row.delivery_pin,
          riderName: row.rider_name,
          riderPhoneMasked: row.rider_phone_masked,
          riderVehicle: row.rider_vehicle,
          leaveAtGate: Boolean(row.leave_at_gate),
          createdAt: row.created_at,
          deliveredAt: row.delivered_at ?? undefined,
          rating: row.rating ?? undefined,
          ratingTags: row.rating_tags ?? undefined,
          feedback: row.feedback ?? undefined,
          invoiceNumber: row.invoice_number,
        }));
      }
    }
    return MOCK_PAST_ORDERS;
  },

  async submitRating(
    orderId: string,
    rating: number,
    tags: string[],
    feedback: string
  ): Promise<{ success: boolean }> {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('orders')
        .update({ rating, rating_tags: tags, feedback })
        .eq('id', orderId);
    }
    return { success: true };
  },

  subscribeToOrder(
    orderId: string,
    onStageChange: (stage: OrderStage) => void
  ): () => void {
    if (!isSupabaseConfigured || !supabase) {
      return () => {};
    }

    const channel = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          const nextStage = payload.new?.stage as OrderStage | undefined;
          if (nextStage) onStageChange(nextStage);
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  },
};
