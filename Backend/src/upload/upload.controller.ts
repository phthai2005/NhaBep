import { Request, Response } from 'express';

function buildPublicUrl(req: Request, relativePath: string): string {
  const configuredBase = process.env.APP_BASE_URL?.replace(/\/+$/, '');
  const hostBase = configuredBase || `${req.protocol}://${req.get('host')}`;
  return `${hostBase}${relativePath}`;
}

export const uploadController = {
  uploadRecipeImage(req: Request, res: Response) {
    const file = req.file;
    if (!file) {
      res.status(400).json({ message: 'Vui lòng chọn ảnh món ăn (field: image)' });
      return;
    }

    const relativePath = `/uploads/recipes/${file.filename}`;
    res.status(201).json({
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: relativePath,
      url: buildPublicUrl(req, relativePath),
    });
  },

  uploadStepImage(req: Request, res: Response) {
    const file = req.file;
    if (!file) {
      res
        .status(400)
        .json({ message: 'Vui lòng chọn ảnh minh họa bước nấu (field: image)' });
      return;
    }

    const relativePath = `/uploads/steps/${file.filename}`;
    res.status(201).json({
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
      path: relativePath,
      url: buildPublicUrl(req, relativePath),
    });
  },

  uploadMultipleStepImages(req: Request, res: Response) {
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      res
        .status(400)
        .json({ message: 'Vui lòng chọn ít nhất 1 ảnh bước nấu (field: images)' });
      return;
    }

    const uploaded = files.map((file) => {
      const relativePath = `/uploads/steps/${file.filename}`;
      return {
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: relativePath,
        url: buildPublicUrl(req, relativePath),
      };
    });

    res.status(201).json({
      count: uploaded.length,
      files: uploaded,
    });
  },
};

export default uploadController;
