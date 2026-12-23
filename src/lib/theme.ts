import { getStaticTokenColor } from './tokens.gen'

// Centralized theme colors for charts and visualizations.
// ECharts draws on a canvas, which cannot resolve CSS variables.
export const THEME_COLORS = {
  dark: {
    backgroundColor: 'transparent',
    textColor: getStaticTokenColor('--color-brand-text', 'dark'),
  },
  light: {
    backgroundColor: 'transparent',
    textColor: getStaticTokenColor('--color-brand-text', 'light'),
  },
}

export function getThemeColor(isDark: boolean): string | undefined {
  return isDark ? THEME_COLORS.dark.textColor : THEME_COLORS.light.textColor
}
