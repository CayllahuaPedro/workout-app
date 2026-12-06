export const colors = {
  background: '#07090d',
  surface: '#10141b',
  surfaceAlt: '#181d26',
  border: '#222935',
  text: '#f5f5f5',
  textMuted: '#8a8a8a',
  accent: '#1f8fff',
  onAccent: '#05070b',
  accentTint: 'rgba(31, 143, 255, 0.10)',
  success: '#3ddc84',
  danger: '#ff4d4f',
  warning: '#ffb020',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

export const radii = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const fonts = {
  display: 'BarlowCondensed_800ExtraBold',
  displaySemi: 'BarlowCondensed_600SemiBold',
} as const;
