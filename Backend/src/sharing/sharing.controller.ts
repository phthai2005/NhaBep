import { NextFunction, Response } from 'express';
import { z } from 'zod';

import { AuthenticatedRequest } from '../auth/auth.middleware';
import sharingService, { SharingError } from './sharing.service';

const createShareSchema = z.object({
  recipeId: z.string().min(1, 'Thiếu recipeId'),
  expiresInDays: z.number().int().min(1).max(365).optional(),
});

const cloneShareSchema = z.object({
  customTitle: z.string().min(2).max(150).optional(),
  isPublic: z.boolean().optional(),
});

function getParamCode(req: AuthenticatedRequest): string {
  const raw = req.params.code;
  return Array.isArray(raw) ? raw[0] : raw;
}

export const sharingController = {
  async createShare(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập' });
        return;
      }

      const parsed = createShareSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Dữ liệu tạo mã chia sẻ không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const result = await sharingService.createShareLink(
        parsed.data.recipeId,
        req.user.sub,
        parsed.data.expiresInDays
      );
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof SharingError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async resolve(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await sharingService.resolveShareCode(getParamCode(req));
      res.json(result);
    } catch (err) {
      if (err instanceof SharingError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async clone(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Vui lòng đăng nhập để sao chép công thức' });
        return;
      }

      const parsed = cloneShareSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          message: 'Tham số sao chép không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const cloned = await sharingService.cloneToPersonalKitchen(
        getParamCode(req),
        req.user.sub,
        parsed.data
      );
      res.status(201).json(cloned);
    } catch (err) {
      if (err instanceof SharingError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },
};

export default sharingController;
