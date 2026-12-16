import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import path from 'path';

export const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function createDiskUpload(subfolder: 'recipes' | 'steps') {
  const destinationDir = path.join(UPLOADS_ROOT, subfolder);
  ensureDir(destinationDir);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureDir(destinationDir);
      cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      cb(null, `${subfolder}-${unique}${ext}`);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: MAX_FILE_SIZE_BYTES,
    },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(new Error('Chỉ hỗ trợ định dạng ảnh JPEG, PNG, WEBP hoặc HEIC'));
        return;
      }
      cb(null, true);
    },
  });
}

export const recipeImageUpload = createDiskUpload('recipes');
export const stepImageUpload = createDiskUpload('steps');
