export interface NormalizedMeasurement {
  amount: number | null;
  unit: string;
  baseAmount: number | null;
  baseUnit: 'g' | 'ml' | 'count' | 'other';
}

const UNIT_ALIAS_MAP: Record<string, string> = {
  // Mass
  g: 'g',
  gr: 'g',
  gram: 'g',
  grams: 'g',
  gam: 'g',
  kg: 'kg',
  kilo: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  ký: 'kg',
  ky: 'kg',
  lạng: 'lạng',
  lang: 'lạng',

  // Volume
  ml: 'ml',
  mililit: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  l: 'l',
  lit: 'l',
  lít: 'l',
  liter: 'l',
  liters: 'l',

  // Spoons & Cups
  'muỗng canh': 'muỗng canh',
  'muong canh': 'muỗng canh',
  'thìa canh': 'muỗng canh',
  'thia canh': 'muỗng canh',
  tbsp: 'muỗng canh',
  tablespoon: 'muỗng canh',
  tablespoons: 'muỗng canh',
  mc: 'muỗng canh',

  'muỗng cà phê': 'muỗng cà phê',
  'muong ca phe': 'muỗng cà phê',
  'muỗng cafe': 'muỗng cà phê',
  'thìa cà phê': 'muỗng cà phê',
  'thia ca phe': 'muỗng cà phê',
  tsp: 'muỗng cà phê',
  teaspoon: 'muỗng cà phê',
  teaspoons: 'muỗng cà phê',
  mcf: 'muỗng cà phê',

  chén: 'chén',
  chen: 'chén',
  bát: 'chén',
  bat: 'chén',
  cup: 'chén',
  cups: 'chén',

  // Count units
  quả: 'quả',
  qua: 'quả',
  trái: 'quả',
  trai: 'quả',
  củ: 'củ',
  cu: 'củ',
  nhánh: 'nhánh',
  nhanh: 'nhánh',
  tép: 'tép',
  tep: 'tép',
  cây: 'cây',
  cay: 'cây',
  miếng: 'miếng',
  mieng: 'miếng',
  bìa: 'bìa',
  bia: 'bìa',
  con: 'con',
  gói: 'gói',
  goi: 'gói',
  túi: 'túi',
  tui: 'túi',
  bó: 'bó',
  bo: 'bó',
  lá: 'lá',
  la: 'lá',
};

export const STANDARD_UNITS = [
  'g',
  'kg',
  'lạng',
  'ml',
  'l',
  'muỗng canh',
  'muỗng cà phê',
  'chén',
  'quả',
  'củ',
  'nhánh',
  'tép',
  'cây',
  'miếng',
  'bìa',
  'con',
  'gói',
  'bó',
  'vừa đủ',
] as const;

/**
 * Remove Vietnamese diacritics and lowercase for normalized ingredient search/matching.
 */
export function normalizeIngredientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Standardize measurement unit strings (e.g., "gram" -> "g", "thìa canh" -> "muỗng canh").
 */
export function normalizeUnit(unit: string): string {
  const cleaned = unit.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleaned) {
    return 'vừa đủ';
  }
  return UNIT_ALIAS_MAP[cleaned] ?? cleaned;
}

/**
 * Convert an amount + unit into a canonical measurement with base unit (g / ml / count / other).
 */
export function normalizeMeasurement(
  amount: number | null,
  unit: string
): NormalizedMeasurement {
  const standardUnit = normalizeUnit(unit);

  if (amount === null || Number.isNaN(amount)) {
    return {
      amount: null,
      unit: standardUnit,
      baseAmount: null,
      baseUnit: 'other',
    };
  }

  switch (standardUnit) {
    case 'kg':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number((amount * 1000).toFixed(2)),
        baseUnit: 'g',
      };
    case 'lạng':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number((amount * 100).toFixed(2)),
        baseUnit: 'g',
      };
    case 'g':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number(amount.toFixed(2)),
        baseUnit: 'g',
      };
    case 'l':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number((amount * 1000).toFixed(2)),
        baseUnit: 'ml',
      };
    case 'ml':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number(amount.toFixed(2)),
        baseUnit: 'ml',
      };
    case 'muỗng canh':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number((amount * 15).toFixed(2)),
        baseUnit: 'ml',
      };
    case 'muỗng cà phê':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number((amount * 5).toFixed(2)),
        baseUnit: 'ml',
      };
    case 'chén':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number((amount * 240).toFixed(2)),
        baseUnit: 'ml',
      };
    case 'quả':
    case 'củ':
    case 'nhánh':
    case 'tép':
    case 'cây':
    case 'miếng':
    case 'bìa':
    case 'con':
    case 'gói':
    case 'túi':
    case 'bó':
    case 'lá':
      return {
        amount,
        unit: standardUnit,
        baseAmount: Number(amount.toFixed(2)),
        baseUnit: 'count',
      };
    default:
      return {
        amount,
        unit: standardUnit,
        baseAmount: amount,
        baseUnit: 'other',
      };
  }
}
