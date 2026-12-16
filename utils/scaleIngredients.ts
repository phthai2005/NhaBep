import { Ingredient } from '@/types/recipe';

export interface ScaledIngredient extends Ingredient {
  scaledAmount: number | null;
  displayAmount: string;
}

const COMMON_FRACTIONS: Array<{ value: number; symbol: string }> = [
  { value: 0.25, symbol: '¼' },
  { value: 1 / 3, symbol: '⅓' },
  { value: 0.5, symbol: '½' },
  { value: 2 / 3, symbol: '⅔' },
  { value: 0.75, symbol: '¾' },
];

/**
 * Format a scaled numeric amount into a clean, readable string for cooking
 * (e.g., 1.5 -> "1½", 0.25 -> "¼", 200.0 -> "200").
 */
export function formatAmount(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) {
    return '';
  }

  if (amount <= 0) {
    return '0';
  }

  // For larger measurements (grams, ml), round to whole numbers or 0.5
  if (amount >= 10) {
    const rounded = Math.round(amount * 2) / 2;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '');
  }

  const whole = Math.floor(amount);
  const remainder = amount - whole;

  if (remainder < 0.08) {
    return String(Math.max(whole, 0));
  }
  if (remainder > 0.92) {
    return String(whole + 1);
  }

  for (const frac of COMMON_FRACTIONS) {
    if (Math.abs(remainder - frac.value) < 0.08) {
      return whole > 0 ? `${whole}${frac.symbol}` : frac.symbol;
    }
  }

  return Number(amount.toFixed(1)).toString();
}

/**
 * Scale a single numeric quantity according to target servings vs base servings.
 */
export function scaleAmount(
  amount: number | null,
  baseServings: number,
  targetServings: number
): number | null {
  if (amount === null || Number.isNaN(amount)) {
    return null;
  }
  if (baseServings <= 0 || targetServings <= 0) {
    return amount;
  }
  const ratio = targetServings / baseServings;
  return Number((amount * ratio).toFixed(2));
}

/**
 * Recalculate all ingredient amounts for a given target serving size.
 */
export function scaleIngredients(
  ingredients: Ingredient[],
  baseServings: number,
  targetServings: number
): ScaledIngredient[] {
  return ingredients.map((item) => {
    const scaled = scaleAmount(item.amount, baseServings, targetServings);
    return {
      ...item,
      scaledAmount: scaled,
      displayAmount: formatAmount(scaled),
    };
  });
}

/**
 * Format seconds into MM:SS or HH:MM:SS for timers.
 */
export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}
