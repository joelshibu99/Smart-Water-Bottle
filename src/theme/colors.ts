/** HydraSense tokens: deep-water header, light body, one blue-to-aqua accent. */
export const colors = {
  primary: '#1d6fe0',
  primarySoft: '#e8f1fd',
  aqua: '#27c4d9',
  navy: '#07244a',
  white: '#ffffff',
  onNavy: '#a9c6ea',
  background: '#eef3f9',
  surface: '#ffffff',
  border: '#e2e9f2',
  textPrimary: '#0d1b2e',
  textSecondary: '#566479',
  textMuted: '#8a96a8',
  success: '#1f9d73',
  warning: '#b7741a',
  error: '#c23f37',
} as const;

export const gradients = {
  hero: 'linear-gradient(160deg, #07244a 0%, #0e4a94 60%, #1d6fe0 100%)',
  accent: 'linear-gradient(120deg, #1d6fe0 0%, #1fa8dd 100%)',
  water: 'linear-gradient(180deg, #5ee0ee 0%, #1d8fe0 100%)',
} as const;

export const shadow = '0px 8px 24px rgba(13, 45, 92, 0.09)';
