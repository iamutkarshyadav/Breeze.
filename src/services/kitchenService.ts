import { MOCK_DISHES, MOCK_KITCHENS } from '@/data/mockData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Dish, ImageAssetKey, Kitchen } from '@/types';

function mapKitchen(row: Record<string, unknown>): Kitchen {
  return {
    id: String(row.id),
    name: String(row.name),
    tagline: String(row.tagline ?? ''),
    cuisines: Array.isArray(row.cuisines) ? (row.cuisines as string[]) : [],
    area: String(row.area ?? ''),
    address: String(row.address ?? ''),
    distanceKm: Number(row.distance_km ?? 1.0),
    deliveryMins: Number(row.delivery_mins ?? 20),
    rating: Number(row.rating ?? 4.6),
    reviewCount: Number(row.review_count ?? 120),
    isPureVeg: Boolean(row.is_pure_veg),
    isLateNight: Boolean(row.is_late_night),
    fssaiLicense: String(row.fssai_license ?? ''),
    hygieneGrade: String(row.hygiene_grade ?? 'Grade A+'),
    openHours: String(row.open_hours ?? '8:00 AM - 11:00 PM'),
    avgSavingsPerOrder: Number(row.avg_savings_per_order ?? 120),
    imageKey: (row.image_key as ImageAssetKey) ?? 'masala_dosa',
    menuSections: Array.isArray(row.menu_sections)
      ? (row.menu_sections as string[])
      : ['Bestsellers'],
    mapPosition: {
      xPct: Number(row.map_x_pct ?? 50),
      yPct: Number(row.map_y_pct ?? 50),
    },
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
  };
}

function mapDish(row: Record<string, unknown>): Dish {
  return {
    id: String(row.id),
    kitchenId: String(row.kitchen_id),
    kitchenName: String(row.kitchen_name),
    name: String(row.name),
    shortDescription: String(row.short_description ?? ''),
    category: String(row.category ?? ''),
    menuSection: String(row.menu_section ?? 'Bestsellers'),
    price: Number(row.price),
    elsewherePrice: Number(row.elsewhere_price),
    isVeg: Boolean(row.is_veg),
    isBestseller: Boolean(row.is_bestseller),
    isLateNight: Boolean(row.is_late_night),
    isCombo: Boolean(row.is_combo),
    prepMins: Number(row.prep_mins ?? 15),
    rating: Number(row.rating ?? 4.7),
    imageKey: (row.image_key as ImageAssetKey) ?? 'masala_dosa',
    stickerLabel: row.sticker_label ? String(row.sticker_label) : undefined,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    customizations: Array.isArray(row.customizations)
      ? (row.customizations as Dish['customizations'])
      : undefined,
  };
}

export const kitchenService = {
  async getKitchens(): Promise<Kitchen[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('kitchens').select('*');
      if (!error && data && data.length > 0) {
        return data.map((row) => mapKitchen(row as Record<string, unknown>));
      }
    }
    return MOCK_KITCHENS;
  },

  async getKitchenById(id: string): Promise<Kitchen | undefined> {
    const kitchens = await this.getKitchens();
    return kitchens.find((k) => k.id === id);
  },

  async getDishes(): Promise<Dish[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('dishes').select('*');
      if (!error && data && data.length > 0) {
        return data.map((row) => mapDish(row as Record<string, unknown>));
      }
    }
    return MOCK_DISHES;
  },

  async getDishesByKitchen(kitchenId: string): Promise<Dish[]> {
    const dishes = await this.getDishes();
    return dishes.filter((d) => d.kitchenId === kitchenId);
  },

  async getDishesUnder(maxPrice: number): Promise<Dish[]> {
    const dishes = await this.getDishes();
    return dishes.filter((d) => d.price <= maxPrice);
  },

  async searchCatalog(query: string): Promise<{ dishes: Dish[]; kitchens: Kitchen[] }> {
    const q = query.trim().toLowerCase();
    const [dishes, kitchens] = await Promise.all([
      this.getDishes(),
      this.getKitchens(),
    ]);
    if (!q) return { dishes, kitchens };

    return {
      dishes: dishes.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.kitchenName.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      ),
      kitchens: kitchens.filter(
        (k) =>
          k.name.toLowerCase().includes(q) ||
          k.area.toLowerCase().includes(q) ||
          k.cuisines.some((c) => c.toLowerCase().includes(q))
      ),
    };
  },
};
