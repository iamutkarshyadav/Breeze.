import { MOCK_LOCATIONS } from '@/data/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { LocationPin } from '@/types';

export const locationService = {
  async searchLocations(query: string): Promise<LocationPin[]> {
    const trimmed = query.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('serviceable_zones')
        .select('*')
        .eq('is_active', true);

      if (!error && data && data.length > 0) {
        const mapped: LocationPin[] = data.map((row) => ({
          id: row.id,
          label: row.area_name,
          subLabel: `${row.name}, ${row.city}`,
          areaName: row.area_name,
          city: row.city,
          distanceKm: 0.6,
          coordinates: { latitude: row.latitude, longitude: row.longitude },
          serviceable: true,
        }));
        if (!trimmed) return mapped;
        return mapped.filter(
          (l) =>
            l.label.toLowerCase().includes(trimmed) ||
            l.subLabel.toLowerCase().includes(trimmed)
        );
      }
    }

    if (!trimmed) return MOCK_LOCATIONS;
    return MOCK_LOCATIONS.filter(
      (l) =>
        l.label.toLowerCase().includes(trimmed) ||
        l.subLabel.toLowerCase().includes(trimmed) ||
        l.areaName.toLowerCase().includes(trimmed)
    );
  },

  async checkServiceability(lat: number, lng: number): Promise<LocationPin> {
    // Indiranagar, Koramangala, Domlur core bounding zone
    const inCoreZone = lat >= 12.88 && lat <= 13.02 && lng >= 77.56 && lng <= 77.69;
    if (inCoreZone) {
      return {
        ...MOCK_LOCATIONS[0],
        coordinates: { latitude: lat, longitude: lng },
        serviceable: true,
      };
    }
    return {
      ...MOCK_LOCATIONS[6],
      coordinates: { latitude: lat, longitude: lng },
      serviceable: false,
    };
  },

  async submitWaitlist(
    contact: string,
    areaLabel?: string,
    coords?: { latitude: number; longitude: number }
  ): Promise<{ success: boolean; error?: string }> {
    if (!contact.trim()) {
      return { success: false, error: 'Enter a phone number or email address.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('zone_waitlist').insert({
        contact: contact.trim(),
        area_label: areaLabel ?? null,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
      });
      if (error) return { success: false, error: error.message };
    }

    return { success: true };
  },
};
