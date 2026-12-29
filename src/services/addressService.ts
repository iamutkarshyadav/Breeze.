import { MOCK_SAVED_ADDRESSES } from '@/data/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { DeliveryAddress } from '@/types';

export const addressService = {
  async getAddresses(): Promise<DeliveryAddress[]> {
    if (isSupabaseConfigured && supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((row) => ({
            id: row.id,
            label: row.label as DeliveryAddress['label'],
            flatBuilding: row.flat_building,
            landmark: row.landmark ?? '',
            areaName: row.area_name,
            city: row.city ?? 'Bengaluru',
            instructions: row.instructions ?? '',
            leaveAtGate: Boolean(row.leave_at_gate),
          }));
        }
      }
    }
    return MOCK_SAVED_ADDRESSES;
  },

  async saveAddress(
    address: Omit<DeliveryAddress, 'id'>
  ): Promise<DeliveryAddress> {
    if (isSupabaseConfigured && supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('addresses')
          .insert({
            user_id: user.id,
            label: address.label,
            flat_building: address.flatBuilding,
            landmark: address.landmark,
            area_name: address.areaName,
            city: address.city,
            instructions: address.instructions,
            leave_at_gate: address.leaveAtGate,
          })
          .select('*')
          .single();

        if (!error && data) {
          return {
            id: data.id,
            label: data.label as DeliveryAddress['label'],
            flatBuilding: data.flat_building,
            landmark: data.landmark ?? '',
            areaName: data.area_name,
            city: data.city ?? 'Bengaluru',
            instructions: data.instructions ?? '',
            leaveAtGate: Boolean(data.leave_at_gate),
          };
        }
      }
    }

    return {
      ...address,
      id: `addr-${Date.now()}`,
    };
  },
};
