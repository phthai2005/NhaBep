import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';

import { AuthJwtPayload, getJwtSecret } from './auth.middleware';
import prisma from '../prisma';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  handle?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name?: string;
  bio?: string;
  location?: string;
  avatarUrl?: string;
}

function toPublicUser(user: {
  id: string;
  email: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
  bio: string;
  location: string | null;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    handle: user.handle,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    location: user.location,
    createdAt: user.createdAt,
  };
}

function signAccessToken(user: { id: string; email: string; handle: string }): string {
  const payload: AuthJwtPayload = {
    sub: user.id,
    email: user.email,
    handle: user.handle,
  };
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

function generateDefaultHandle(name: string, email: string): string {
  const raw = (name || email.split('@')[0] || 'bepnha')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `@${raw || 'user'}${suffix}`;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const authService = {
  async register(input: RegisterInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AuthError('Email này đã được đăng ký', 409);
    }

    let handle = input.handle?.trim()
      ? input.handle.trim().startsWith('@')
        ? input.handle.trim().toLowerCase()
        : `@${input.handle.trim().toLowerCase()}`
      : generateDefaultHandle(input.name, email);

    const existingHandle = await prisma.user.findUnique({ where: { handle } });
    if (existingHandle) {
      handle = generateDefaultHandle(input.name, email);
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: input.name.trim(),
        handle,
      },
    });

    const accessToken = signAccessToken(user);
    return {
      user: toPublicUser(user),
      accessToken,
    };
  },

  async login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AuthError('Email hoặc mật khẩu không chính xác', 401);
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new AuthError('Email hoặc mật khẩu không chính xác', 401);
    }

    const accessToken = signAccessToken(user);
    return {
      user: toPublicUser(user),
      accessToken,
    };
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: {
            recipes: true,
            favorites: true,
            sharedRecipes: true,
          },
        },
      },
    });

    if (!user) {
      throw new AuthError('Không tìm thấy tài khoản', 404);
    }

    return {
      ...toPublicUser(user),
      stats: {
        recipesCount: user._count.recipes,
        favoritesCount: user._count.favorites,
        sharedRecipesCount: user._count.sharedRecipes,
      },
    };
  },

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.bio !== undefined ? { bio: input.bio.trim() } : {}),
        ...(input.location !== undefined
          ? { location: input.location.trim() || null }
          : {}),
        ...(input.avatarUrl !== undefined
          ? { avatarUrl: input.avatarUrl.trim() || null }
          : {}),
      },
    });

    return toPublicUser(user);
  },
};

export default authService;
