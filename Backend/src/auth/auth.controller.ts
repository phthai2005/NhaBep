import { NextFunction, Response } from 'express';
import { z } from 'zod';

import { AuthenticatedRequest } from './auth.middleware';
import authService, { AuthError } from './auth.service';

const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  name: z.string().min(2, 'Tên hiển thị tối thiểu 2 ký tự').max(80),
  handle: z
    .string()
    .regex(/^@?[a-zA-Z0-9_.-]{3,30}$/, 'Handle chỉ gồm chữ, số và ký tự _ . -')
    .optional(),
});

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  bio: z.string().max(300).optional(),
  location: z.string().max(100).optional(),
  avatarUrl: z.string().url('Avatar URL không hợp lệ').or(z.literal('')).optional(),
});

export const authController = {
  async register(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Dữ liệu đăng ký không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const result = await authService.register(parsed.data);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Thông tin đăng nhập không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const result = await authService.login(parsed.data);
      res.json(result);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Chưa xác thực' });
        return;
      }
      const user = await authService.getMe(req.user.sub);
      res.json(user);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },

  async updateProfile(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Chưa xác thực' });
        return;
      }
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: 'Dữ liệu cập nhật không hợp lệ',
          errors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const user = await authService.updateProfile(req.user.sub, parsed.data);
      res.json(user);
    } catch (err) {
      if (err instanceof AuthError) {
        res.status(err.status).json({ message: err.message });
        return;
      }
      next(err);
    }
  },
};

export default authController;
