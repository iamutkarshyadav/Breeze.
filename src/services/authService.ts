import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types';

export const authService = {
  async sendPhoneOtp(phone: string): Promise<{ success: boolean; error?: string }> {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      return { success: false, error: 'Enter a valid 10-digit mobile number.' };
    }
    const formatted = phone.startsWith('+') ? phone : `+91${cleaned.slice(-10)}`;

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOtp({ phone: formatted });
      if (error) return { success: false, error: error.message };
      return { success: true };
    }

    return { success: true };
  },

  async verifyPhoneOtp(
    phone: string,
    otp: string
  ): Promise<{ success: boolean; profile?: UserProfile; error?: string }> {
    const cleaned = otp.replace(/\D/g, '');
    if (cleaned.length < 4) {
      return { success: false, error: 'Enter the 4-digit code sent to your phone.' };
    }

    const digits = phone.replace(/\D/g, '').slice(-10);
    const formatted = `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: `+91${digits}`,
        token: cleaned,
        type: 'sms',
      });
      if (error || !data.user) {
        return { success: false, error: error?.message ?? 'Invalid code.' };
      }

      const { data: profileRow } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      return {
        success: true,
        profile: {
          id: data.user.id,
          phone: formatted,
          name: profileRow?.full_name ?? 'Breeze Diner',
          email: profileRow?.email ?? '',
          totalSaved: profileRow?.total_saved ?? 1420,
          ordersCount: profileRow?.orders_count ?? 12,
          isAuthenticated: true,
        },
      };
    }

    return {
      success: true,
      profile: {
        id: 'mock-user-1',
        phone: formatted,
        name: 'Utkarsh Verma',
        email: 'utkarsh@breeze.food',
        totalSaved: 1420,
        ordersCount: 12,
        isAuthenticated: true,
      },
    };
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  },
};
