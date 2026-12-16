import { create } from 'zustand';

import storage from '@/services/storage';
import {
  CookingProgress,
  Ingredient,
  Recipe,
  ShoppingListItem,
} from '@/types/recipe';
import { ScaledIngredient } from '@/utils/scaleIngredients';

interface CookingState {
  shoppingList: ShoppingListItem[];
  progressByRecipe: Record<string, CookingProgress>;
  hasHydrated: boolean;

  hydrate: () => Promise<void>;

  // Shopping list actions
  addMissingIngredientsToShoppingList: (
    recipe: Recipe,
    scaledIngredients: ScaledIngredient[],
    checkedIngredientIds: string[]
  ) => Promise<number>;
  addManualShoppingItem: (
    name: string,
    amount: number | null,
    unit: string,
    category?: NonNullable<Ingredient['category']>
  ) => Promise<void>;
  toggleShoppingItem: (itemId: string) => Promise<void>;
  removeShoppingItem: (itemId: string) => Promise<void>;
  clearCheckedShoppingItems: () => Promise<void>;
  clearAllShoppingItems: () => Promise<void>;

  // Cooking progress & per-recipe checklist actions
  ensureProgress: (recipe: Recipe) => CookingProgress;
  setServingsForRecipe: (recipe: Recipe, servings: number) => Promise<void>;
  toggleIngredientChecked: (recipe: Recipe, ingredientId: string) => Promise<void>;
  setCurrentStep: (recipe: Recipe, stepIndex: number) => Promise<void>;
  toggleStepCompleted: (recipe: Recipe, stepId: string) => Promise<void>;
  resetCookingProgress: (recipeId: string) => Promise<void>;
}

function createDefaultProgress(recipe: Recipe): CookingProgress {
  return {
    recipeId: recipe.id,
    currentStepIndex: 0,
    completedStepIds: [],
    checkedIngredientIds: [],
    servings: recipe.servings,
    updatedAt: new Date().toISOString(),
  };
}

function normalizeKey(name: string, unit: string): string {
  return `${name.trim().toLowerCase()}__${unit.trim().toLowerCase()}`;
}

export const useCookingStore = create<CookingState>((set, get) => ({
  shoppingList: [],
  progressByRecipe: {},
  hasHydrated: false,

  hydrate: async () => {
    const [shoppingList, progressByRecipe] = await Promise.all([
      storage.getShoppingList(),
      storage.getCookingProgressMap(),
    ]);
    set({ shoppingList, progressByRecipe, hasHydrated: true });
  },

  addMissingIngredientsToShoppingList: async (
    recipe,
    scaledIngredients,
    checkedIngredientIds
  ) => {
    const checkedSet = new Set(checkedIngredientIds);
    const missing = scaledIngredients.filter((ing) => !checkedSet.has(ing.id));

    if (missing.length === 0) {
      return 0;
    }

    const currentList = [...get().shoppingList];
    const indexByKey = new Map<string, number>();

    currentList.forEach((item, idx) => {
      indexByKey.set(normalizeKey(item.name, item.unit), idx);
    });

    for (const ing of missing) {
      const key = normalizeKey(ing.name, ing.unit);
      const existingIdx = indexByKey.get(key);

      if (existingIdx !== undefined) {
        const existing = currentList[existingIdx];
        const mergedAmount =
          existing.amount !== null && ing.scaledAmount !== null
            ? Number((existing.amount + ing.scaledAmount).toFixed(2))
            : existing.amount ?? ing.scaledAmount;

        currentList[existingIdx] = {
          ...existing,
          amount: mergedAmount,
          checked: false,
          recipeIds: existing.recipeIds.includes(recipe.id)
            ? existing.recipeIds
            : [...existing.recipeIds, recipe.id],
          recipeTitles: existing.recipeTitles.includes(recipe.title)
            ? existing.recipeTitles
            : [...existing.recipeTitles, recipe.title],
        };
      } else {
        const newItem: ShoppingListItem = {
          id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: ing.name,
          amount: ing.scaledAmount,
          unit: ing.unit,
          category: ing.category ?? 'Khác',
          checked: false,
          recipeIds: [recipe.id],
          recipeTitles: [recipe.title],
        };
        indexByKey.set(key, currentList.length);
        currentList.push(newItem);
      }
    }

    set({ shoppingList: currentList });
    await storage.saveShoppingList(currentList);
    return missing.length;
  },

  addManualShoppingItem: async (name, amount, unit, category = 'Khác') => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const newItem: ShoppingListItem = {
      id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed,
      amount,
      unit: unit.trim(),
      category,
      checked: false,
      recipeIds: [],
      recipeTitles: ['Thêm thủ công'],
    };

    const next = [newItem, ...get().shoppingList];
    set({ shoppingList: next });
    await storage.saveShoppingList(next);
  },

  toggleShoppingItem: async (itemId) => {
    const next = get().shoppingList.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    set({ shoppingList: next });
    await storage.saveShoppingList(next);
  },

  removeShoppingItem: async (itemId) => {
    const next = get().shoppingList.filter((item) => item.id !== itemId);
    set({ shoppingList: next });
    await storage.saveShoppingList(next);
  },

  clearCheckedShoppingItems: async () => {
    const next = get().shoppingList.filter((item) => !item.checked);
    set({ shoppingList: next });
    await storage.saveShoppingList(next);
  },

  clearAllShoppingItems: async () => {
    set({ shoppingList: [] });
    await storage.saveShoppingList([]);
  },

  ensureProgress: (recipe) => {
    const existing = get().progressByRecipe[recipe.id];
    if (existing) {
      return existing;
    }
    return createDefaultProgress(recipe);
  },

  setServingsForRecipe: async (recipe, servings) => {
    const clamped = Math.max(1, Math.min(20, Math.round(servings)));
    const current = get().ensureProgress(recipe);
    const nextMap: Record<string, CookingProgress> = {
      ...get().progressByRecipe,
      [recipe.id]: {
        ...current,
        servings: clamped,
        updatedAt: new Date().toISOString(),
      },
    };
    set({ progressByRecipe: nextMap });
    await storage.saveCookingProgressMap(nextMap);
  },

  toggleIngredientChecked: async (recipe, ingredientId) => {
    const current = get().ensureProgress(recipe);
    const exists = current.checkedIngredientIds.includes(ingredientId);
    const nextChecked = exists
      ? current.checkedIngredientIds.filter((id) => id !== ingredientId)
      : [...current.checkedIngredientIds, ingredientId];

    const nextMap: Record<string, CookingProgress> = {
      ...get().progressByRecipe,
      [recipe.id]: {
        ...current,
        checkedIngredientIds: nextChecked,
        updatedAt: new Date().toISOString(),
      },
    };
    set({ progressByRecipe: nextMap });
    await storage.saveCookingProgressMap(nextMap);
  },

  setCurrentStep: async (recipe, stepIndex) => {
    const current = get().ensureProgress(recipe);
    const maxIndex = Math.max(0, recipe.steps.length - 1);
    const clamped = Math.max(0, Math.min(maxIndex, stepIndex));

    const nextMap: Record<string, CookingProgress> = {
      ...get().progressByRecipe,
      [recipe.id]: {
        ...current,
        currentStepIndex: clamped,
        updatedAt: new Date().toISOString(),
      },
    };
    set({ progressByRecipe: nextMap });
    await storage.saveCookingProgressMap(nextMap);
  },

  toggleStepCompleted: async (recipe, stepId) => {
    const current = get().ensureProgress(recipe);
    const exists = current.completedStepIds.includes(stepId);
    const nextCompleted = exists
      ? current.completedStepIds.filter((id) => id !== stepId)
      : [...current.completedStepIds, stepId];

    const nextMap: Record<string, CookingProgress> = {
      ...get().progressByRecipe,
      [recipe.id]: {
        ...current,
        completedStepIds: nextCompleted,
        updatedAt: new Date().toISOString(),
      },
    };
    set({ progressByRecipe: nextMap });
    await storage.saveCookingProgressMap(nextMap);
  },

  resetCookingProgress: async (recipeId) => {
    const nextMap = { ...get().progressByRecipe };
    delete nextMap[recipeId];
    set({ progressByRecipe: nextMap });
    await storage.saveCookingProgressMap(nextMap);
  },
}));

export default useCookingStore;
