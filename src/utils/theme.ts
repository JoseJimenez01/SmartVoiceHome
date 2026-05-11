// src/utils/theme.ts
export const Colors = {
  // Primary Blues
  royalBlue: '#2451B7',
  royalBlueDark: '#1A3A8F',
  royalBlueLight: '#3B6FE0',
  royalBlueGlow: 'rgba(36, 81, 183, 0.35)',

  // Silver / Platinum
  silver: '#C0C8D8',
  silverLight: '#E2E8F4',
  silverDark: '#8A96AA',
  platinum: '#D8DEE9',

  // Accent — Cyan-teal (combines with blue + silver)
  accent: '#00C2FF',
  accentGlow: 'rgba(0, 194, 255, 0.25)',
  accentDim: '#0097CC',

  // Backgrounds
  bgDeep: '#05080F',
  bgDark: '#0A0F1E',
  bgCard: '#0F1628',
  bgCardHover: '#141C35',
  bgOverlay: 'rgba(10, 15, 30, 0.85)',

  // Status
  onGreen: '#00E676',
  onGreenGlow: 'rgba(0, 230, 118, 0.3)',
  offRed: '#FF3D5A',
  offRedGlow: 'rgba(255, 61, 90, 0.3)',

  // Text
  textPrimary: '#E8EEF8',
  textSecondary: '#8A96AA',
  textMuted: '#4A5568',

  // Borders
  borderDim: 'rgba(192, 200, 216, 0.12)',
  borderFocus: '#2451B7',
  borderAccent: '#00C2FF',
};

export const Typography = {
  fontDisplay: 'System',       // Replace with a custom font if loaded
  fontBody: 'System',
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 26,
    xxxl: 32,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  full: 9999,
};