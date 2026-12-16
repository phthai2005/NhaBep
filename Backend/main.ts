import 'dotenv/config';
import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';

import authRouter from './src/auth/auth.routes';
import ingredientsRouter from './src/ingredients/ingredients.routes';
import prisma from './src/prisma';
import recipesRouter from './src/recipes/recipes.routes';
import sharingRouter from './src/sharing/sharing.routes';
import { UPLOADS_ROOT } from './src/upload/upload.middleware';
import uploadRouter from './src/upload/upload.routes';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded recipe & step photos
app.use('/uploads', express.static(UPLOADS_ROOT));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'BepNha Backend',
    timestamp: new Date().toISOString(),
  });
});

// Domain routes
app.use('/api/auth', authRouter);
app.use('/api/recipes', recipesRouter);
app.use('/api/ingredients', ingredientsRouter);
app.use('/api/sharing', sharingRouter);
app.use('/api/upload', uploadRouter);

// 404 fallback
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Endpoint không tồn tại' });
});

// Centralized error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Dung lượng ảnh tối đa là 5MB'
        : `Lỗi tải tệp: ${err.message}`;
    res.status(400).json({ message });
    return;
  }

  if (err instanceof Error) {
    res.status(400).json({ message: err.message });
    return;
  }

  res.status(500).json({ message: 'Đã xảy ra lỗi hệ thống' });
});

const server = app.listen(PORT, () => {
  console.log(`BepNha Backend listening on http://localhost:${PORT}`);
});

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

export default app;
