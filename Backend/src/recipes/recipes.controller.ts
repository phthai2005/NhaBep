import { NextFunction, Response } from 'express';
import { z } from 'zod';

import { AuthenticatedRequest } from '../auth/auth.middleware';
import recipesService, { RecipeError } from './recipes.service';

const ingredientSchema = z.object({
  name: z.string().min(1, 'Tên nguyên liệu không được trống'),
  amount: z.number().nullable().optional(),
  unit: z.string().default('vừa đủ'),
  note: z.string().optional(),
  category: z.string().optional(),
});

const stepSchema = z.object({
  order: z.number().int().positive().optional(),
  title: z.string().optional(),
  instruction: z.string().min(1, 'Hướng dẫn bước nấu không được trống'),
  timerSeconds: z.number().int().nonnegative().nullable().optional(),
  tip: z.string().optional(),
  imageUrl: z.string().optional(),
});

const createRecipeSchema = z.object({
  title: z.string().min(2, 'Tên món tối thiểu 2 ký tự').max(150),
  description: z.string().min(1).max(1000).default(''),
  imageUrl: z.string().optional(),
  category: z.string().optional(),
  difficulty: z.enum(['Dễ', 'Trung bình', 'Khó']).optional(),
  prepTimeMinutes: z.number().int().min(0).optional(),
  cookTimeMinutes: z.number().int().min(1).optional(),
  servings: z.number().int().min(1).max(50).optional(),
  isPublic: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  ingredients: z.array(ingredientSchema).min(1, 'Cần ít nhất 1 nguyên liệu'),
  steps: z.array(stepSchema).min(1, 'Cần ít nhất 1 bước hướng dẫn'),
});

const updateRecipeSchema = createRecipeSchema.partial();

const visibilitySchema = z.object({
  isPublic: z.boolean().optional(),
});

function getParamId(req: AuthenticatedRequest): string {
  const raw = req.params.id;
  return Array.isArray(raw) ? raw[0] : raw;
}

export const recipesController = {
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const q = req.query;
      const maxTimeRaw =
        typeof q.maxTimeMinutes === 'string'
          ? Number(q.maxTimeMinutes)
          : undefined;

      const sortBy =
        q.sortBy === 'newest' || q.sortBy === 'quickest'
          ? q.sortBy
          : 'popular';

      const items = await recipesService.list({
        query: typeof q.query === 'string' ? q.query : undefined,
        category: typeof q.category === 'string' ? q.category : undefined,
        difficulty: typeof q.difficulty === 'string' ? q.difficulty : undefined,
        maxTimeMinutes:
          maxTimeRaw !== undefined && !Number.isNaN(maxTimeRaw)
            ? maxTimeRaw
            : undefined,
        sortBy,
        onlyMine: q.onlyMine === 'true',
        onlyFavorites: q.onlyFavorites === 'true',
        userId: req.user?.sub,
      });

      res.json(items);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const recipe = await recipesService.getById(getParamId(req), req.user?.sub);
      res.json(recipe);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập' });
        return;
      }

      const parsed = createRecipeSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Dữ liệu công thức không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const created = await recipesService.create(req.user.sub, parsed.data);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập' });
        return;
      }

      const parsed = updateRecipeSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Dữ liệu cập nhật không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const updated = await recipesService.update(
        getParamId(req),
        req.user.sub,
        parsed.data
      );
      res.json(updated);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async toggleVisibility(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập' });
        return;
      }

      const parsed = visibilitySchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ message: 'Giá trị isPublic phải là boolean' });
        return;
      }

      const updated = await recipesService.setVisibility(
        getParamId(req),
        req.user.sub,
        parsed.data.isPublic
      );
      res.json(updated);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập' });
        return;
      }

      const result = await recipesService.remove(getParamId(req), req.user.sub);
      res.json(result);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async toggleFavorite(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập' });
        return;
      }

      const result = await recipesService.toggleFavorite(
        getParamId(req),
        req.user.sub
      );
      res.json(result);
    } catch (err) {
      if (err instanceof RecipeError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },
};

export default recipesController;
