export type ImageAssetKey =
  | 'map_indiranagar'
  | 'hero_biryani'
  | 'hero_late_night_roll'
  | 'idli_vada'
  | 'masala_dosa'
  | 'paneer_roll'
  | 'rajma_chawal'
  | 'chole_bhature'
  | 'dum_biryani'
  | 'dal_thali';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationPin {
  id: string;
  label: string;
  subLabel: string;
  areaName: string;
  city: string;
  distanceKm: number;
  coordinates: Coordinates;
  serviceable: boolean;
}

export interface DeliveryAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  flatBuilding: string;
  landmark: string;
  areaName: string;
  city: string;
  instructions: string;
  leaveAtGate: boolean;
}

export interface CustomizationOption {
  id: string;
  name: string;
  priceDelta: number;
  isDefault?: boolean;
  isVeg?: boolean;
}

export interface CustomizationGroup {
  id: string;
  title: string;
  subtitle: string;
  required: boolean;
  maxSelect: number;
  options: CustomizationOption[];
}

export interface Dish {
  id: string;
  kitchenId: string;
  kitchenName: string;
  name: string;
  shortDescription: string;
  category: string;
  menuSection: string;
  price: number;
  elsewherePrice: number;
  isVeg: boolean;
  isBestseller?: boolean;
  isLateNight?: boolean;
  isCombo?: boolean;
  prepMins: number;
  rating: number;
  imageKey: ImageAssetKey;
  stickerLabel?: string;
  tags: string[];
  customizations?: CustomizationGroup[];
  mapPosition?: { xPct: number; yPct: number };
}

export interface Kitchen {
  id: string;
  name: string;
  tagline: string;
  cuisines: string[];
  area: string;
  address: string;
  distanceKm: number;
  deliveryMins: number;
  rating: number;
  reviewCount: number;
  isPureVeg: boolean;
  isLateNight: boolean;
  fssaiLicense: string;
  hygieneGrade: string;
  openHours: string;
  avgSavingsPerOrder: number;
  imageKey: ImageAssetKey;
  menuSections: string[];
  mapPosition: { xPct: number; yPct: number };
  highlights: string[];
}

export interface CartItem {
  cartKey: string;
  dishId: string;
  kitchenId: string;
  kitchenName: string;
  name: string;
  unitPrice: number;
  elsewhereUnitPrice: number;
  quantity: number;
  isVeg: boolean;
  imageKey: ImageAssetKey;
  selectedOptions: {
    groupTitle: string;
    optionId: string;
    name: string;
    priceDelta: number;
  }[];
}

export interface BillBreakdown {
  itemTotal: number;
  elsewhereItemTotal: number;
  deliveryFee: number;
  elsewhereDeliveryFee: number;
  platformFee: number;
  elsewherePlatformFee: number;
  packagingFee: number;
  elsewherePackagingFee: number;
  gstAmount: number;
  elsewhereGstAmount: number;
  grandTotal: number;
  elsewhereGrandTotal: number;
  totalSavings: number;
}

export type OrderStage =
  | 'confirmed'
  | 'kitchen'
  | 'on_the_way'
  | 'arrived'
  | 'delivered';

export interface OrderRecord {
  id: string;
  displayCode: string;
  kitchenId: string;
  kitchenName: string;
  kitchenArea: string;
  items: CartItem[];
  bill: BillBreakdown;
  address: DeliveryAddress;
  paymentMethod: string;
  upiHandle: string;
  stage: OrderStage;
  etaMinutes: number;
  deliveryPin: string;
  riderName: string;
  riderPhoneMasked: string;
  riderVehicle: string;
  leaveAtGate: boolean;
  createdAt: string;
  deliveredAt?: string;
  rating?: number;
  ratingTags?: string[];
  feedback?: string;
  invoiceNumber: string;
}

export type UpiAppId = 'gpay' | 'phonepe' | 'paytm' | 'cred' | 'bhim' | 'custom';

export interface FilterState {
  sortBy: 'relevance' | 'price_low' | 'fastest' | 'rating' | 'savings';
  pureVegOnly: boolean;
  underPrice: number | null;
  minRating: number | null;
  maxDeliveryMins: number | null;
  zeroFeesOnly: boolean;
}

export interface UserProfile {
  id: string;
  phone: string;
  name: string;
  email: string;
  totalSaved: number;
  ordersCount: number;
  isAuthenticated: boolean;
}
