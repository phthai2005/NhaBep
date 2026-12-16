const primaryLight = '#D9532F';
const primaryDark = '#F2744E';

export const Colors = {
  light: {
    text: '#1F1A17',
    textSecondary: '#6B5E55',
    textMuted: '#9B8E85',
    background: '#FFFBF7',
    surface: '#FFFFFF',
    surfaceAlt: '#F7EFE8',
    border: '#ECE2D9',
    tint: primaryLight,
    primary: primaryLight,
    primarySoft: '#FCEAE4',
    accent: '#2E7D5B',
    accentSoft: '#E3F3EC',
    warning: '#D97706',
    warningSoft: '#FEF3C7',
    danger: '#DC2626',
    dangerSoft: '#FEE2E2',
    tabIconDefault: '#A4968C',
    tabIconSelected: primaryLight,
    cardShadow: 'rgba(31, 26, 23, 0.08)',
  },
  dark: {
    text: '#FAF5F0',
    textSecondary: '#C7BBB2',
    textMuted: '#8F8278',
    background: '#161210',
    surface: '#221C18',
    surfaceAlt: '#2D2520',
    border: '#3A302A',
    tint: primaryDark,
    primary: primaryDark,
    primarySoft: '#3B231B',
    accent: '#48A97F',
    accentSoft: '#193529',
    warning: '#F59E0B',
    warningSoft: '#3B2E13',
    danger: '#F87171',
    dangerSoft: '#3E1C1C',
    tabIconDefault: '#7E7269',
    tabIconSelected: primaryDark,
    cardShadow: 'rgba(0, 0, 0, 0.35)',
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];

export default Colors;
