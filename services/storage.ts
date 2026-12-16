import AsyncStorage from '@react-native-async-storage/async-storage';

import { CookingProgress, Recipe, ShoppingListItem, User } from '@/types/recipe';

const STORAGE_KEYS = {
  OFFLINE_RECIPES: '@bepnha/offline_recipes',
  USER_RECIPES: '@bepnha/user_recipes',
  BOOKMARKED_IDS: '@bepnha/bookmarked_ids',
  LIKED_IDS: '@bepnha/liked_ids',
  SHOPPING_LIST: '@bepnha/shopping_list',
  COOKING_PROGRESS: '@bepnha/cooking_progress',
  USER_PROFILE: '@bepnha/user_profile',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  // --- Offline recipes cache (cook without internet) ---
  async getOfflineRecipes(): Promise<Recipe[]> {
    return readJson<Recipe[]>(STORAGE_KEYS.OFFLINE_RECIPES, []);
  },

  async saveOfflineRecipe(recipe: Recipe): Promise<Recipe[]> {
    const existing = await this.getOfflineRecipes();
    const updated: Recipe[] = [
      { ...recipe, isOfflineSaved: true },
      ...existing.filter((item) => item.id !== recipe.id),
    ];
    await writeJson(STORAGE_KEYS.OFFLINE_RECIPES, updated);
    return updated;
  },

  async removeOfflineRecipe(recipeId: string): Promise<Recipe[]> {
    const existing = await this.getOfflineRecipes();
    const updated = existing.filter((item) => item.id !== recipeId);
    await writeJson(STORAGE_KEYS.OFFLINE_RECIPES, updated);
    return updated;
  },

  async saveAllOfflineRecipes(recipes: Recipe[]): Promise<void> {
    await writeJson(STORAGE_KEYS.OFFLINE_RECIPES, recipes);
  },

  // --- User-created recipes ---
  async getUserRecipes(): Promise<Recipe[]> {
    return readJson<Recipe[]>(STORAGE_KEYS.USER_RECIPES, []);
  },

  async saveUserRecipes(recipes: Recipe[]): Promise<void> {
    await writeJson(STORAGE_KEYS.USER_RECIPES, recipes);
  },

  // --- Bookmarks & Likes ---
  async getBookmarkedIds(): Promise<string[]> {
    return readJson<string[]>(STORAGE_KEYS.BOOKMARKED_IDS, []);
  },

  async saveBookmarkedIds(ids: string[]): Promise<void> {
    await writeJson(STORAGE_KEYS.BOOKMARKED_IDS, ids);
  },

  async getLikedIds(): Promise<string[]> {
    return readJson<string[]>(STORAGE_KEYS.LIKED_IDS, []);
  },

  async saveLikedIds(ids: string[]): Promise<void> {
    await writeJson(STORAGE_KEYS.LIKED_IDS, ids);
  },

  // --- Shopping list ---
  async getShoppingList(): Promise<ShoppingListItem[]> {
    return readJson<ShoppingListItem[]>(STORAGE_KEYS.SHOPPING_LIST, []);
  },

  async saveShoppingList(items: ShoppingListItem[]): Promise<void> {
    await writeJson(STORAGE_KEYS.SHOPPING_LIST, items);
  },

  // --- Cooking progress map keyed by recipeId ---
  async getCookingProgressMap(): Promise<Record<string, CookingProgress>> {
    return readJson<Record<string, CookingProgress>>(
      STORAGE_KEYS.COOKING_PROGRESS,
      {}
    );
  },

  async saveCookingProgressMap(
    progressMap: Record<string, CookingProgress>
  ): Promise<void> {
    await writeJson(STORAGE_KEYS.COOKING_PROGRESS, progressMap);
  },

  // --- User profile ---
  async getUserProfile(): Promise<User | null> {
    return readJson<User | null>(STORAGE_KEYS.USER_PROFILE, null);
  },

  async saveUserProfile(user: User): Promise<void> {
    await writeJson(STORAGE_KEYS.USER_PROFILE, user);
  },

  // --- Clear all app data ---
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  },
};

export default storage;
