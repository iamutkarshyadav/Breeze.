import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { UserProfile } from '@/types';

interface AuthState {
  profile: UserProfile;
  pendingPhone: string;
  setPendingPhone: (phone: string) => void;
  completeAuth: (profile: UserProfile) => void;
  recordOrderSavings: (savedAmount: number) => void;
  logout: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  id: 'guest',
  phone: '',
  name: 'Utkarsh Verma',
  email: '',
  totalSaved: 1420,
  ordersCount: 12,
  isAuthenticated: false,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      pendingPhone: '',
      setPendingPhone: (phone) => set({ pendingPhone: phone }),
      completeAuth: (profile) => set({ profile, pendingPhone: '' }),
      recordOrderSavings: (savedAmount) =>
        set((state) => ({
          profile: {
            ...state.profile,
            totalSaved: state.profile.totalSaved + Math.max(0, Math.round(savedAmount)),
            ordersCount: state.profile.ordersCount + 1,
          },
        })),
      logout: () => set({ profile: DEFAULT_PROFILE, pendingPhone: '' }),
    }),
    {
      name: 'breeze-auth-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
