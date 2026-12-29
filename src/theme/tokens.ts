export const colors = {
  // Core brand surfaces & ink
  surface: '#F8F6F1', // Warm Paper canvas
  surfaceContainer: '#FFFFFF', // Pure White cards
  surfaceMuted: '#F1EFE9',
  ink: '#111111', // Pitch Black primary ink
  onInk: '#FFFFFF',
  slate: '#3F3F46', // High-Contrast Slate secondary ink
  muted: '#52525B', // Subtle Meta Ink
  outline: '#E5E2DA', // Hairline Divider

  // Semantic accents (zero pink, zero neon)
  primary: '#FF5500', // Blaze Tangerine CTAs & + buttons
  primaryPressed: '#E64D00',
  onPrimary: '#111111',
  primaryTint: '#FFF1EB',

  emerald: '#15803D', // Crisp Emerald Green (ALL prices, savings, zero-fee callouts)
  onEmerald: '#FFFFFF',
  emeraldTint: '#ECFDF5',
  emeraldBorder: '#BBF7D0',

  saffron: '#FFC700', // Saffron Yellow die-cut stickers
  onSaffron: '#111111',

  // Late night & neutral contrast surfaces
  nightCanvas: '#111111',
  nightSurface: '#18181B',
  nightBorder: '#27272A',
  nightMuted: '#A1A1AA',
  nightText: '#F8F6F1',

  // Error / warning (high-contrast slate/burnt amber — no pink)
  danger: '#B91C1C',
  dangerTint: '#FEF2F2',
  dangerBorder: '#FECACA',

  // Scrims
  scrim: 'rgba(17, 17, 17, 0.56)',
  scrimLight: 'rgba(17, 17, 17, 0.24)',
} as const;

export const fonts = {
  displayExtraBold: 'BricolageGrotesque_800ExtraBold',
  displayBold: 'BricolageGrotesque_700Bold',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
  bodyExtraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const tabularStyle = {
  fontVariant: ['tabular-nums'] as ('tabular-nums')[],
};

export const typography = {
  displayXl: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -0.88,
  },
  displayXlMobile: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: -0.64,
  },
  headlineLg: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.56,
  },
  headlineMd: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.44,
  },
  priceLg: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.56,
    ...tabularStyle,
  },
  priceMd: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.16,
    ...tabularStyle,
  },
  priceSm: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
    ...tabularStyle,
  },
  titleLg: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.18,
  },
  titleMd: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
  },
  titleSm: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodySm: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  labelLg: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.14,
  },
  labelSm: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.12,
  },
} as const;

export const spacing = {
  xxs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 32,
  pageMargin: 16,
  headerHeight: 56,
  bottomNavHeight: 64,
} as const;

export const radii = {
  sm: 4,
  default: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const motion = {
  stateChangeMs: 120,
  surfaceEnterMs: 220,
  surfaceExitMs: 150,
  springSnappy: { damping: 18, stiffness: 280, mass: 0.7 },
  springGentle: { damping: 22, stiffness: 180, mass: 0.9 },
  springSheet: { damping: 24, stiffness: 240, mass: 0.85 },
} as const;

export const formatRupees = (amount: number): string => {
  const safe = Math.max(0, Math.round(amount));
  return `₹${safe.toLocaleString('en-IN')}`;
};
