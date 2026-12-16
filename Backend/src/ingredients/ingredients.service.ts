import prisma from '../prisma';
import {
  STANDARD_UNITS,
  normalizeIngredientName,
  normalizeMeasurement,
} from './unitNormalizer';

export interface NormalizeIngredientInput {
  name: string;
  amount?: number | null;
  unit: string;
}

export interface PantryMatchOptions {
  availableIngredients: string[];
  userId?: string;
  minMatchPercent?: number;
  limit?: number;
}

export const ingredientsService = {
  getSupportedUnits() {
    return STANDARD_UNITS;
  },

  normalizeList(items: NormalizeIngredientInput[]) {
    return items.map((item) => {
      const measurement = normalizeMeasurement(item.amount ?? null, item.unit);
      return {
        originalName: item.name,
        normalizedName: normalizeIngredientName(item.name),
        originalUnit: item.unit,
        normalizedUnit: measurement.unit,
        amount: measurement.amount,
        baseAmount: measurement.baseAmount,
        baseUnit: measurement.baseUnit,
      };
    });
  },

  /**
   * Find recipes that best match the user's available pantry ingredients.
   * Returns recipes ranked by match percentage and fewest missing ingredients.
   */
  async findRecipesByAvailableIngredients(options: PantryMatchOptions) {
    const normalizedPantry = Array.from(
      new Set(
        options.availableIngredients
          .map((item) => normalizeIngredientName(item))
          .filter(Boolean)
      )
    );

    if (normalizedPantry.length === 0) {
      return [];
    }

    const minMatchPercent = options.minMatchPercent ?? 0;
    const limit = Math.min(options.limit ?? 20, 50);

    const recipes = await prisma.recipe.findMany({
      where: options.userId
        ? {
            OR: [{ isPublic: true }, { authorId: options.userId }],
          }
        : { isPublic: true },
      include: {
        author: {
          select: { id: true, name: true, handle: true, avatarUrl: true },
        },
        ingredients: {
          orderBy: { order: 'asc' },
        },
      },
    });

    const scored = recipes
      .map((recipe) => {
        const totalIngredients = recipe.ingredients.length;
        if (totalIngredients === 0) {
          return null;
        }

        const matchedIngredients: typeof recipe.ingredients = [];
        const missingIngredients: typeof recipe.ingredients = [];

        for (const ing of recipe.ingredients) {
          const isMatched = normalizedPantry.some(
            (pantryItem) =>
              ing.normalizedName.includes(pantryItem) ||
              pantryItem.includes(ing.normalizedName)
          );

          if (isMatched) {
            matchedIngredients.push(ing);
          } else {
            missingIngredients.push(ing);
          }
        }

        const matchPercent = Math.round(
          (matchedIngredients.length / totalIngredients) * 100
        );

        if (matchedIngredients.length === 0 || matchPercent < minMatchPercent) {
          return null;
        }

        return {
          recipe,
          matchPercent,
          matchedCount: matchedIngredients.length,
          totalCount: totalIngredients,
          missingCount: missingIngredients.length,
          matchedIngredients: matchedIngredients.map((i) => ({
            id: i.id,
            name: i.name,
            amount: i.amount,
            unit: i.normalizedUnit,
          })),
          missingIngredients: missingIngredients.map((i) => ({
            id: i.id,
            name: i.name,
            amount: i.amount,
            unit: i.normalizedUnit,
            category: i.category,
          })),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => {
        if (b.matchPercent !== a.matchPercent) {
          return b.matchPercent - a.matchPercent;
        }
        if (a.missingCount !== b.missingCount) {
          return a.missingCount - b.missingCount;
        }
        return b.recipe.likesCount - a.recipe.likesCount;
      })
      .slice(0, limit);

    return scored;
  },
};

export default ingredientsService;
