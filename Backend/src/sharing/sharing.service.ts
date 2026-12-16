import crypto from 'crypto';

import prisma from '../prisma';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateShortCode(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `BN-${code}`;
}

export class SharingError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const sharingService = {
  async createShareLink(
    recipeId: string,
    userId: string,
    expiresInDays?: number
  ) {
    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, title: true, isPublic: true, authorId: true },
    });

    if (!recipe) {
      throw new SharingError('Không tìm thấy công thức để chia sẻ', 404);
    }

    if (!recipe.isPublic && recipe.authorId !== userId) {
      throw new SharingError(
        'Bạn không có quyền chia sẻ công thức riêng tư này',
        403
      );
    }

    // Reuse existing active share record created by this user if not expired
    const existing = await prisma.sharedRecipe.findFirst({
      where: {
        recipeId,
        createdById: userId,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      orderBy: { createdAt: 'desc' },
    });

    const record =
      existing ??
      (await (async () => {
        let shortCode = generateShortCode();
        for (let attempt = 0; attempt < 5; attempt++) {
          const conflict = await prisma.sharedRecipe.findUnique({
            where: { shortCode },
            select: { id: true },
          });
          if (!conflict) break;
          shortCode = generateShortCode();
        }

        const expiresAt =
          expiresInDays && expiresInDays > 0
            ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
            : null;

        return prisma.sharedRecipe.create({
          data: {
            shortCode,
            recipeId,
            createdById: userId,
            expiresAt,
          },
        });
      })());

    const baseUrl = (
      process.env.APP_BASE_URL || 'http://localhost:4000'
    ).replace(/\/+$/, '');
    const scheme = process.env.DEEP_LINK_SCHEME || 'bepnhaapp';

    return {
      shortCode: record.shortCode,
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      shareUrl: `${baseUrl}/api/sharing/${record.shortCode}`,
      deepLink: `${scheme}://recipe/${recipe.id}?code=${record.shortCode}`,
      expiresAt: record.expiresAt,
      viewsCount: record.viewsCount,
      clonesCount: record.clonesCount,
    };
  },

  async resolveShareCode(code: string) {
    const normalizedCode = code.trim().toUpperCase();
    const shared = await prisma.sharedRecipe.findUnique({
      where: { shortCode: normalizedCode },
      include: {
        recipe: {
          include: {
            author: {
              select: { id: true, name: true, handle: true, avatarUrl: true },
            },
            ingredients: { orderBy: { order: 'asc' } },
            steps: { orderBy: { order: 'asc' } },
          },
        },
        createdBy: {
          select: { id: true, name: true, handle: true, avatarUrl: true },
        },
      },
    });

    if (!shared) {
      throw new SharingError('Mã chia sẻ không tồn tại', 404);
    }

    if (shared.expiresAt && shared.expiresAt.getTime() < Date.now()) {
      throw new SharingError('Mã chia sẻ đã hết hạn', 410);
    }

    await prisma.sharedRecipe.update({
      where: { id: shared.id },
      data: { viewsCount: { increment: 1 } },
    });

    return {
      shortCode: shared.shortCode,
      sharedBy: shared.createdBy,
      viewsCount: shared.viewsCount + 1,
      clonesCount: shared.clonesCount,
      recipe: shared.recipe,
    };
  },

  /**
   * Deep-clone a shared recipe (ingredients + steps) into the current user's personal kitchen.
   */
  async cloneToPersonalKitchen(
    code: string,
    targetUserId: string,
    options?: { customTitle?: string; isPublic?: boolean }
  ) {
    const normalizedCode = code.trim().toUpperCase();
    const shared = await prisma.sharedRecipe.findUnique({
      where: { shortCode: normalizedCode },
      include: {
        recipe: {
          include: {
            ingredients: { orderBy: { order: 'asc' } },
            steps: { orderBy: { order: 'asc' } },
          },
        },
      },
    });

    if (!shared) {
      throw new SharingError('Mã chia sẻ không tồn tại', 404);
    }

    if (shared.expiresAt && shared.expiresAt.getTime() < Date.now()) {
      throw new SharingError('Mã chia sẻ đã hết hạn', 410);
    }

    const source = shared.recipe;

    const cloned = await prisma.$transaction(async (tx) => {
      const created = await tx.recipe.create({
        data: {
          authorId: targetUserId,
          clonedFromId: source.id,
          title: options?.customTitle?.trim() || source.title,
          description: source.description,
          imageUrl: source.imageUrl,
          category: source.category,
          difficulty: source.difficulty,
          prepTimeMinutes: source.prepTimeMinutes,
          cookTimeMinutes: source.cookTimeMinutes,
          servings: source.servings,
          isPublic: options?.isPublic ?? false,
          tags: source.tags,
          ingredients: {
            create: source.ingredients.map((ing) => ({
              name: ing.name,
              normalizedName: ing.normalizedName,
              amount: ing.amount,
              unit: ing.unit,
              normalizedUnit: ing.normalizedUnit,
              note: ing.note,
              category: ing.category,
              order: ing.order,
            })),
          },
          steps: {
            create: source.steps.map((step) => ({
              order: step.order,
              title: step.title,
              instruction: step.instruction,
              timerSeconds: step.timerSeconds,
              tip: step.tip,
              imageUrl: step.imageUrl,
            })),
          },
        },
        include: {
          author: {
            select: { id: true, name: true, handle: true, avatarUrl: true },
          },
          ingredients: { orderBy: { order: 'asc' } },
          steps: { orderBy: { order: 'asc' } },
        },
      });

      await tx.sharedRecipe.update({
        where: { id: shared.id },
        data: { clonesCount: { increment: 1 } },
      });

      return created;
    });

    return cloned;
  },
};

export default sharingService;
