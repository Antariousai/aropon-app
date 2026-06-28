/** Aropon DokanKhata design tokens — brand #0A6EB4 */
export const brand = {
  primary: '#0A6EB4',
  dark: '#0A5D97',
  darker: '#074A78',
  light: '#3AA3D8',
  fabStart: '#27A7E1',
  fabEnd: '#1F8FC6',
} as const;

export const colors = {
  brand: brand.primary,
  brandDark: brand.dark,
  brandLight: brand.light,
  surface: '#FAFAFA',
  card: '#FFFFFF',
  ink: '#22332A',
  inkSecondary: '#1D2C23',
  muted: '#9AA89E',
  mutedDark: '#5C6F63',
  border: '#E9EDE9',
  receive: '#2E7D32',
  pay: '#D32F2F',
  amber: '#F9A825',
  profitStart: '#1F6B27',
  profitEnd: '#2E7D32',
  black: '#000000',
  white: '#FFFFFF',
  scrim: 'rgba(0,0,0,0.45)',
  syncOnline: '#2E7D32',
  syncPending: '#F9A825',
  syncOffline: '#9AA89E',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  touchMin: 44,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 22,
  pill: 999,
} as const;

export const fonts = {
  bengaliRegular: 'HindSiliguri_400Regular',
  bengaliMedium: 'HindSiliguri_500Medium',
  bengaliSemiBold: 'HindSiliguri_600SemiBold',
  bengaliBold: 'HindSiliguri_700Bold',
  numeral: 'HindSiliguri_700Bold',
  latinSemiBold: 'Outfit_600SemiBold',
  latinBold: 'Outfit_700Bold',
  latinExtraBold: 'Outfit_800ExtraBold',
  latinRegular: 'Outfit_400Regular',
} as const;

export const typography = {
  appTitle:    { fontFamily: fonts.bengaliBold,     fontSize: 32, lineHeight: 40 },
  screenTitle: { fontFamily: fonts.bengaliBold,     fontSize: 22, lineHeight: 30 },
  sectionTitle:{ fontFamily: fonts.bengaliSemiBold, fontSize: 18, lineHeight: 26 },
  body:        { fontFamily: fonts.bengaliRegular,  fontSize: 18, lineHeight: 28 },
  bodySm:      { fontFamily: fonts.bengaliRegular,  fontSize: 16, lineHeight: 24 },
  label:       { fontFamily: fonts.bengaliSemiBold, fontSize: 15, lineHeight: 22 },
  caption:     { fontFamily: fonts.bengaliRegular,  fontSize: 13, lineHeight: 20 },
  heroAmount:  { fontFamily: fonts.numeral,         fontSize: 52, lineHeight: 60 },
  cardAmount:  { fontFamily: fonts.numeral,         fontSize: 30, lineHeight: 38 },
  numeralLg:   { fontFamily: fonts.numeral,         fontSize: 34, lineHeight: 42 },
} as const;

export function shade(hex: string, percent: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const f = (c: number) =>
    Math.max(0, Math.min(255, Math.round(percent < 0 ? c * (1 + percent) : c + (255 - c) * percent)));
  return `#${[f(r), f(g), f(b)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}
