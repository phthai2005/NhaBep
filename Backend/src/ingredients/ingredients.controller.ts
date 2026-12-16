import { NextFunction, Response } from 'express';
import { z } from 'zod';

import { AuthenticatedRequest } from '../auth/auth.middleware';
import ingredientsService from './ingredients.service';

const normalizeSchema = z.object({
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1),
        amount: z.number().nullable().optional(),
        unit: z.string(),
      })
    )
    .min(1, 'Cần ít nhất 1 nguyên liệu để chuẩn hóa'),
});

const matchRecipesSchema = z.object({
  ingredients: z
    .array(z.string().min(1))
    .min(1, 'Hãy nhập ít nhất 1 nguyên liệu có sẵn'),
  minMatchPercent: z.number().min(0).max(100).optional(),
  limit: z.number().int().min(1).max(50).optional(),
});

export const ingredientsController = {
  getUnits(_req: AuthenticatedRequest, res: Response) {
    res.json({ units: ingredientsService.getSupportedUnits() });
  },

  normalize(req: AuthenticatedRequest, res: Response) {
    const parsed = normalizeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: 'Dữ liệu nguyên liệu không hợp lệ',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const normalized = ingredientsService.normalizeList(parsed.data.ingredients);
    res.json({ items: normalized });
  },

  async matchRecipes(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const parsed = matchRecipesSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Danh sách nguyên liệu tìm kiếm không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const results = await ingredientsService.findRecipesByAvailableIngredients({
        availableIngredients: parsed.data.ingredients,
        userId: req.user?.sub,
        minMatchPercent: parsed.data.minMatchPercent,
        limit: parsed.data.limit,
      });

      res.json({
        total: results.length,
        results,
      });
    } catch (err) {
      next(err);
    }
  },
};

export default ingredientsController;
