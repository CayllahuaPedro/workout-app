export const colors = {
  background: '#0a0a0a',
  surface: '#151515',
  surfaceAlt: '#1f1f1f',
  border: '#262626',
  text: '#f5f5f5',
  textMuted: '#8a8a8a',
  accent: '#d4ff3a',
  onAccent: '#0a0a0a',
  accentTint: 'rgba(212, 255, 58, 0.08)',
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
