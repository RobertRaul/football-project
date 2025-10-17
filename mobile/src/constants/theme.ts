export const lightTheme = {
  primary: '#2ecc71',
  secondary: '#3498db',
  background: '#ffffff',
  surface: '#f5f5f5',
  card: '#ffffff',
  text: '#2c3e50',
  textSecondary: '#7f8c8d',
  border: '#e0e0e0',
  error: '#e74c3c',
  success: '#2ecc71',
  warning: '#f39c12',
  info: '#3498db',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const darkTheme = {
  primary: '#2ecc71',
  secondary: '#3498db',
  background: '#1a1a1a',
  surface: '#2c2c2c',
  card: '#333333',
  text: '#ecf0f1',
  textSecondary: '#95a5a6',
  border: '#404040',
  error: '#e74c3c',
  success: '#2ecc71',
  warning: '#f39c12',
  info: '#3498db',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export type Theme = typeof lightTheme;
