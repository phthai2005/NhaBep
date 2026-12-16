import { Prisma } from '@prisma/client';

import {
  normalizeIngredientName,
  normalizeUnit,
} from '../ingredients/unitNormalizer';
import prisma from '../prisma';

export interface IngredientPayload {
  name: string;
  amount?: number | null;
  unit: string;
  note?: string;
  category?: string;
}

export interface StepPayload {
  order?: number;
  title?: string;
  instruction: string;
  timerSeconds?: number | null;
  tip?: string;
  imageUrl?: string;
}

export interface CreateRecipeInput {
  title: string;
  description: string;
  imageUrl?: string;
  category?: string;
  difficulty?: string;
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
  servings?: number;
  isPublic?: boolean;
  tags?: string[];
  ingredients: IngredientPayload[];
  steps: StepPayload[];
}

export interface UpdateRecipeInput extends Partial<CreateRecipeInput> {}

export interface ListRecipesQuery {
  query?: string;
  category?: string;
  difficulty?: string;
  maxTimeMinutes?: number;
  sortBy?: 'popular' | 'newest' | 'quickest';
  onlyMine?: boolean;
  onlyFavorites?: boolean;
  userId?: string;
}

export class RecipeError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const recipeInclude = {
  author: {
    select: {
      id: true,
      name: true,
      handle: true,
      avatarUrl: true,
    },
  },
  ingredients: {
    orderBy: { order: 'asc' as const },
  },
  steps: {
    orderBy: { order: 'asc' as const },
  },
  _count: {
    select: {
      favorites: true,
    },
  },
};

export const recipesService = {
  async list(params: ListRecipesQuery) {
    const where: Prisma.RecipeWhereInput = {};

    if (params.onlyMine) {
      if (!params.userId) {
        throw new RecipeError('Cần đăng nhập để xem công thức của bạn', 401);
      }
      where.authorId = params.userId;
    } else if (params.onlyFavorites) {
      if (!params.userId) {
        throw new RecipeError('Cần đăng nhập để xem món đã lưu', 401);
      }
      where.favorites = {
        some: { userId: params.userId },
      };
    } else if (params.userId) {
      where.OR = [{ isPublic: true }, { authorId: params.userId }];
    } else {
      where.isPublic = true;
    }

    if (params.category && params.category !== 'Tất cả') {
      where.category = params.category;
    }

    if (params.difficulty && params.difficulty !== 'Tất cả') {
      where.difficulty = params.difficulty;
    }

    if (params.query?.trim()) {
      const keyword = params.query.trim();
      const normalizedKeyword = normalizeIngredientName(keyword);
      where.AND = [
        {
          OR: [
            { title: { contains: keyword, mode: 'insensitive' } },
            { description: { contains: keyword, mode: 'insensitive' } },
            { tags: { has: keyword } },
            {
              ingredients: {
                some: {
                  OR: [
                    { name: { contains: keyword, mode: 'insensitive' } },
                    { normalizedName: { contains: normalizedKeyword } },
                  ],
                },
              },
            },
          ],
        },
      ];
    }

    const orderBy: Prisma.RecipeOrderByWithRelationInput =
      params.sortBy === 'newest'
        ? { createdAt: 'desc' }
        : params.sortBy === 'quickest'
        ? { cookTimeMinutes: 'asc' }
        : { likesCount: 'desc' };

    const recipes = await prisma.recipe.findMany({
      where,
      include: {
        ...recipeInclude,
        favorites: params.userId
          ? { where: { userId: params.userId }, select: { id: true } }
          : false,
      },
      orderBy,
    });

    const filteredByTime =
      params.maxTimeMinutes !== undefined
        ? recipes.filter(
            (item) =>
              item.prepTimeMinutes + item.cookTimeMinutes <=
              params.maxTimeMinutes!
          )
        : recipes;

    return filteredByTime.map((item) => {
      const favoritesArray = Array.isArray(item.favorites)
        ? item.favorites
        : [];
      return {
        ...item,
        isBookmarked: favoritesArray.length > 0,
        favoritesCount: item._count.favorites,
      };
    });
  },

  async getById(recipeId: string, userId?: string) {
    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      include: {
        ...recipeInclude,
        favorites: userId
          ? { where: { userId }, select: { id: true } }
          : false,
      },
    });

    if (!recipe) {
      throw new RecipeError('Không tìm thấy công thức', 404);
    }

    if (!recipe.isPublic && recipe.authorId !== userId) {
      throw new RecipeError('Công thức này đang ở chế độ riêng tư', 403);
    }

    const favoritesArray = Array.isArray(recipe.favorites)
      ? recipe.favorites
      : [];

    return {
      ...recipe,
      isBookmarked: favoritesArray.length > 0,
      favoritesCount: recipe._count.favorites,
    };
  },

  async create(authorId: string, input: CreateRecipeInput) {
    return prisma.recipe.create({
      data: {
        authorId,
        title: input.title.trim(),
        description: input.description.trim(),
        imageUrl: input.imageUrl?.trim() || null,
        category: input.category || 'Món chính',
        difficulty: input.difficulty || 'Dễ',
        prepTimeMinutes: input.prepTimeMinutes ?? 15,
        cookTimeMinutes: input.cookTimeMinutes ?? 30,
        servings: input.servings ?? 2,
        isPublic: input.isPublic ?? true,
        tags: input.tags ?? [],
        ingredients: {
          create: input.ingredients.map((ing, idx) => ({
            name: ing.name.trim(),
            normalizedName: normalizeIngredientName(ing.name),
            amount: ing.amount ?? null,
            unit: ing.unit.trim() || 'vừa đủ',
            normalizedUnit: normalizeUnit(ing.unit),
            note: ing.note?.trim() || null,
            category: ing.category || 'Khác',
            order: idx,
          })),
        },
        steps: {
          create: input.steps.map((step, idx) => ({
            order: step.order ?? idx + 1,
            title: step.title?.trim() || null,
            instruction: step.instruction.trim(),
            timerSeconds: step.timerSeconds ?? null,
            tip: step.tip?.trim() || null,
            imageUrl: step.imageUrl?.trim() || null,
          })),
        },
      },
      include: recipeInclude,
    });
  },

  async update(recipeId: string, userId: string, input: UpdateRecipeInput) {
    const existing = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, authorId: true },
    });

    if (!existing) {
      throw new RecipeError('Không tìm thấy công thức', 404);
    }
    if (existing.authorId !== userId) {
      throw new RecipeError('Bạn không có quyền chỉnh sửa công thức này', 403);
    }

    return prisma.$transaction(async (tx) => {
      if (input.ingredients) {
        await tx.ingredient.deleteMany({ where: { recipeId } });
      }
      if (input.steps) {
        await tx.step.deleteMany({ where: { recipeId } });
      }

      return tx.recipe.update({
        where: { id: recipeId },
        data: {
          ...(input.title !== undefined ? { title: input.title.trim() } : {}),
          ...(input.description !== undefined
            ? { description: input.description.trim() }
            : {}),
          ...(input.imageUrl !== undefined
            ? { imageUrl: input.imageUrl.trim() || null }
            : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.difficulty !== undefined
            ? { difficulty: input.difficulty }
            : {}),
          ...(input.prepTimeMinutes !== undefined
            ? { prepTimeMinutes: input.prepTimeMinutes }
            : {}),
          ...(input.cookTimeMinutes !== undefined
            ? { cookTimeMinutes: input.cookTimeMinutes }
            : {}),
          ...(input.servings !== undefined ? { servings: input.servings } : {}),
          ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
          ...(input.tags !== undefined ? { tags: input.tags } : {}),
          ...(input.ingredients
            ? {
                ingredients: {
                  create: input.ingredients.map((ing, idx) => ({
                    name: ing.name.trim(),
                    normalizedName: normalizeIngredientName(ing.name),
                    amount: ing.amount ?? null,
                    unit: ing.unit.trim() || 'vừa đủ',
                    normalizedUnit: normalizeUnit(ing.unit),
                    note: ing.note?.trim() || null,
                    category: ing.category || 'Khác',
                    order: idx,
                  })),
                },
              }
            : {}),
          ...(input.steps
            ? {
                steps: {
                  create: input.steps.map((step, idx) => ({
                    order: step.order ?? idx + 1,
                    title: step.title?.trim() || null,
                    instruction: step.instruction.trim(),
                    timerSeconds: step.timerSeconds ?? null,
                    tip: step.tip?.trim() || null,
                    imageUrl: step.imageUrl?.trim() || null,
                  })),
                },
              }
            : {}),
        },
        include: recipeInclude,
      });
    });
  },

  async setVisibility(recipeId: string, userId: string, isPublic?: boolean) {
    const existing = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, authorId: true, isPublic: true },
    });

    if (!existing) {
      throw new RecipeError('Không tìm thấy công thức', 404);
    }
    if (existing.authorId !== userId) {
      throw new RecipeError(
        'Bạn không có quyền thay đổi chế độ hiển thị công thức này',
        403
      );
    }

    const nextVisibility =
      typeof isPublic === 'boolean' ? isPublic : !existing.isPublic;

    return prisma.recipe.update({
      where: { id: recipeId },
      data: { isPublic: nextVisibility },
      select: {
        id: true,
        title: true,
        isPublic: true,
        updatedAt: true,
      },
    });
  },

  async remove(recipeId: string, userId: string) {
    const existing = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, authorId: true },
    });

    if (!existing) {
      throw new RecipeError('Không tìm thấy công thức', 404);
    }
    if (existing.authorId !== userId) {
      throw new RecipeError('Bạn không có quyền xóa công thức này', 403);
    }

    await prisma.recipe.delete({ where: { id: recipeId } });
    return { deleted: true, id: recipeId };
  },

  async toggleFavorite(recipeId: string, userId: string) {
    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, isPublic: true, authorId: true, likesCount: true },
    });

    if (!recipe) {
      throw new RecipeError('Không tìm thấy công thức', 404);
    }
    if (!recipe.isPublic && recipe.authorId !== userId) {
      throw new RecipeError('Không thể lưu công thức riêng tư', 403);
    }

    const existing = await prisma.favorite.findUnique({
      where: {
        userId_recipeId: { userId, recipeId },
      },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.favorite.delete({ where: { id: existing.id } }),
        prisma.recipe.update({
          where: { id: recipeId },
          data: { likesCount: Math.max(0, recipe.likesCount - 1) },
        }),
      ]);
      return { favorited: false, likesCount: Math.max(0, recipe.likesCount - 1) };
    }

    await prisma.$transaction([
      prisma.favorite.create({
        data: { userId, recipeId },
      }),
      prisma.recipe.update({
        where: { id: recipeId },
        data: { likesCount: { increment: 1 } },
      }),
    ]);

    return { favorited: true, likesCount: recipe.likesCount + 1 };
  },
};

export default recipesService;
