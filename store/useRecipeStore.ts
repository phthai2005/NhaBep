import { create } from 'zustand';

import recipeService, {
  DEFAULT_CURRENT_USER,
} from '@/services/recipeService';
import storage from '@/services/storage';
import {
  CreateRecipePayload,
  Recipe,
  RecipeCategory,
  RecipeDifficulty,
  RecipeFilter,
  User,
} from '@/types/recipe';

const DEFAULT_FILTER: RecipeFilter = {
  query: '',
  category: 'Tất cả',
  difficulty: 'Tất cả',
  maxTimeMinutes: null,
  sortBy: 'popular',
};

interface RecipeState {
  recipes: Recipe[];
  currentUser: User;
  filter: RecipeFilter;
  isLoading: boolean;
  hasHydrated: boolean;
  error: string | null;

  loadRecipes: () => Promise<void>;
  setQuery: (query: string) => void;
  setCategory: (category: RecipeCategory) => void;
  setDifficulty: (difficulty: RecipeDifficulty | 'Tất cả') => void;
  setMaxTime: (maxTimeMinutes: number | null) => void;
  setSortBy: (sortBy: RecipeFilter['sortBy']) => void;
  resetFilter: () => void;

  toggleLike: (recipeId: string) => Promise<void>;
  toggleBookmark: (recipeId: string) => Promise<void>;
  toggleOfflineSave: (recipeId: string) => Promise<void>;
  createRecipe: (payload: CreateRecipePayload) => Promise<Recipe>;
  deleteRecipe: (recipeId: string) => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'bio' | 'location'>>) => Promise<void>;

  getRecipeById: (recipeId: string) => Recipe | undefined;
  getFilteredRecipes: () => Recipe[];
}

export const useRecipeStore = create<RecipeState>((set, get) => ({
  recipes: [],
  currentUser: DEFAULT_CURRENT_USER,
  filter: DEFAULT_FILTER,
  isLoading: false,
  hasHydrated: false,
  error: null,

  loadRecipes: async () => {
    set({ isLoading: true, error: null });
    try {
      const [recipes, savedProfile] = await Promise.all([
        recipeService.getRecipes(),
        storage.getUserProfile(),
      ]);

      const userCreatedCount = recipes.filter(
        (item) => item.isUserCreated || item.author.id === DEFAULT_CURRENT_USER.id
      ).length;

      const user: User = {
        ...(savedProfile ?? DEFAULT_CURRENT_USER),
        recipesCount: userCreatedCount,
      };

      set({
        recipes,
        currentUser: user,
        isLoading: false,
        hasHydrated: true,
      });
    } catch (err) {
      set({
        isLoading: false,
        hasHydrated: true,
        error:
          err instanceof Error ? err.message : 'Không thể tải danh sách công thức',
      });
    }
  },

  setQuery: (query) =>
    set((state) => ({ filter: { ...state.filter, query } })),

  setCategory: (category) =>
    set((state) => ({ filter: { ...state.filter, category } })),

  setDifficulty: (difficulty) =>
    set((state) => ({ filter: { ...state.filter, difficulty } })),

  setMaxTime: (maxTimeMinutes) =>
    set((state) => ({ filter: { ...state.filter, maxTimeMinutes } })),

  setSortBy: (sortBy) =>
    set((state) => ({ filter: { ...state.filter, sortBy } })),

  resetFilter: () => set({ filter: DEFAULT_FILTER }),

  toggleLike: async (recipeId) => {
    const updated = get().recipes.map((recipe) => {
      if (recipe.id !== recipeId) return recipe;
      const nextLiked = !recipe.isLiked;
      return {
        ...recipe,
        isLiked: nextLiked,
        likes: Math.max(0, recipe.likes + (nextLiked ? 1 : -1)),
      };
    });

    set({ recipes: updated });

    const likedIds = updated
      .filter((item) => item.isLiked)
      .map((item) => item.id);
    await storage.saveLikedIds(likedIds);
  },

  toggleBookmark: async (recipeId) => {
    const updated = get().recipes.map((recipe) =>
      recipe.id === recipeId
        ? { ...recipe, isBookmarked: !recipe.isBookmarked }
        : recipe
    );

    set({ recipes: updated });

    const bookmarkedIds = updated
      .filter((item) => item.isBookmarked)
      .map((item) => item.id);
    await storage.saveBookmarkedIds(bookmarkedIds);
  },

  toggleOfflineSave: async (recipeId) => {
    const target = get().recipes.find((item) => item.id === recipeId);
    if (!target) return;

    const nextSaved = !target.isOfflineSaved;
    if (nextSaved) {
      await storage.saveOfflineRecipe(target);
    } else {
      await storage.removeOfflineRecipe(recipeId);
    }

    set((state) => ({
      recipes: state.recipes.map((item) =>
        item.id === recipeId ? { ...item, isOfflineSaved: nextSaved } : item
      ),
    }));
  },

  createRecipe: async (payload) => {
    const author = get().currentUser;
    const created = await recipeService.createRecipe(payload, author);

    set((state) => ({
      recipes: [created, ...state.recipes],
      currentUser: {
        ...state.currentUser,
        recipesCount: state.currentUser.recipesCount + 1,
      },
    }));

    return created;
  },

  deleteRecipe: async (recipeId) => {
    await recipeService.deleteRecipe(recipeId);
    set((state) => {
      const nextRecipes = state.recipes.filter((item) => item.id !== recipeId);
      const userCreatedCount = nextRecipes.filter(
        (item) => item.isUserCreated || item.author.id === state.currentUser.id
      ).length;

      return {
        recipes: nextRecipes,
        currentUser: {
          ...state.currentUser,
          recipesCount: userCreatedCount,
        },
      };
    });
  },

  updateProfile: async (patch) => {
    const nextUser: User = {
      ...get().currentUser,
      ...patch,
    };
    set({ currentUser: nextUser });
    await storage.saveUserProfile(nextUser);
  },

  getRecipeById: (recipeId) =>
    get().recipes.find((item) => item.id === recipeId),

  getFilteredRecipes: () => {
    const { recipes, filter } = get();
    return recipeService.filterRecipes(recipes, filter);
  },
}));

export default useRecipeStore;
