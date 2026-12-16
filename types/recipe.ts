export type RecipeDifficulty = 'Dễ' | 'Trung bình' | 'Khó';

export type RecipeCategory =
  | 'Tất cả'
  | 'Món chính'
  | 'Canh & Súp'
  | 'Ăn sáng'
  | 'Ăn vặt'
  | 'Đồ uống'
  | 'Chay';

export interface User {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  bio: string;
  location?: string;
  recipesCount: number;
  followersCount: number;
  followingCount: number;
}

export interface Ingredient {
  id: string;
  name: string;
  /** Numeric quantity for the recipe's base servings; null for unmeasured items like "tuỳ thích" */
  amount: number | null;
  unit: string;
  note?: string;
  category?: 'Thịt & Hải sản' | 'Rau củ' | 'Gia vị' | 'Khô & Hạt' | 'Khác';
}

export interface Step {
  id: string;
  order: number;
  title?: string;
  instruction: string;
  /** Optional countdown timer duration in seconds */
  timerSeconds?: number;
  tip?: string;
  imageUrl?: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: Exclude<RecipeCategory, 'Tất cả'>;
  difficulty: RecipeDifficulty;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  likes: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  isUserCreated?: boolean;
  isOfflineSaved?: boolean;
  author: Pick<User, 'id' | 'name' | 'handle' | 'avatarUrl'>;
  ingredients: Ingredient[];
  steps: Step[];
  tags: string[];
  createdAt: string;
}

export interface CreateRecipePayload {
  title: string;
  description: string;
  imageUrl: string;
  category: Exclude<RecipeCategory, 'Tất cả'>;
  difficulty: RecipeDifficulty;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  ingredients: Omit<Ingredient, 'id'>[];
  steps: Omit<Step, 'id' | 'order'>[];
  tags?: string[];
}

export interface ShoppingListItem {
  id: string;
  name: string;
  amount: number | null;
  unit: string;
  category: NonNullable<Ingredient['category']>;
  checked: boolean;
  recipeIds: string[];
  recipeTitles: string[];
}

export interface CookingProgress {
  recipeId: string;
  currentStepIndex: number;
  completedStepIds: string[];
  checkedIngredientIds: string[];
  servings: number;
  updatedAt: string;
}

export interface RecipeFilter {
  query: string;
  category: RecipeCategory;
  difficulty: RecipeDifficulty | 'Tất cả';
  maxTimeMinutes: number | null;
  sortBy: 'popular' | 'newest' | 'quickest';
}
