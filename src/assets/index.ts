import type { ImageSource } from 'expo-image';
import type { ImageAssetKey } from '@/types';

export const IMAGES: Record<ImageAssetKey, ImageSource> = {
  map_indiranagar: require('@assets/images/map_indiranagar.png'),
  hero_biryani: require('@assets/images/hero_biryani.png'),
  hero_late_night_roll: require('@assets/images/hero_late_night_roll.png'),
  idli_vada: require('@assets/images/idli_vada.png'),
  masala_dosa: require('@assets/images/masala_dosa.png'),
  paneer_roll: require('@assets/images/paneer_roll.png'),
  rajma_chawal: require('@assets/images/rajma_chawal.png'),
  chole_bhature: require('@assets/images/chole_bhature.png'),
  dum_biryani: require('@assets/images/dum_biryani.png'),
  dal_thali: require('@assets/images/dal_thali.png'),
};
