import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_LOCATIONS, MOCK_SAVED_ADDRESSES } from '@/data/mockData';
import type { DeliveryAddress, LocationPin } from '@/types';

interface LocationState {
  hasCompletedPinDrop: boolean;
  selectedPin: LocationPin;
  savedAddresses: DeliveryAddress[];
  selectedAddressId: string | null;
  waitlistContacts: string[];
  setPin: (pin: LocationPin) => void;
  confirmPinDrop: (pin?: LocationPin) => void;
  addAddress: (address: DeliveryAddress) => void;
  selectAddress: (id: string) => void;
  addWaitlistContact: (contact: string) => void;
  resetLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      hasCompletedPinDrop: false,
      selectedPin: MOCK_LOCATIONS[0],
      savedAddresses: MOCK_SAVED_ADDRESSES,
      selectedAddressId: MOCK_SAVED_ADDRESSES[0].id,
      waitlistContacts: [],
      setPin: (pin) => set({ selectedPin: pin }),
      confirmPinDrop: (pin) =>
        set({
          selectedPin: pin ?? get().selectedPin,
          hasCompletedPinDrop: true,
        }),
      addAddress: (address) =>
        set((state) => ({
          savedAddresses: [address, ...state.savedAddresses.filter((a) => a.id !== address.id)],
          selectedAddressId: address.id,
        })),
      selectAddress: (id) => set({ selectedAddressId: id }),
      addWaitlistContact: (contact) =>
        set((state) => ({
          waitlistContacts: [contact, ...state.waitlistContacts],
        })),
      resetLocation: () =>
        set({
          hasCompletedPinDrop: false,
          selectedPin: MOCK_LOCATIONS[0],
        }),
    }),
    {
      name: 'breeze-location-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
