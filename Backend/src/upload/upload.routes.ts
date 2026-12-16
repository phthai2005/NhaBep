import { Router } from 'express';

import { requireAuth } from '../auth/auth.middleware';
import uploadController from './upload.controller';
import { recipeImageUpload, stepImageUpload } from './upload.middleware';

const uploadRouter = Router();

uploadRouter.post(
  '/recipe-image',
  requireAuth,
  recipeImageUpload.single('image'),
  uploadController.uploadRecipeImage
);

uploadRouter.post(
  '/step-image',
  requireAuth,
  stepImageUpload.single('image'),
  uploadController.uploadStepImage
);

uploadRouter.post(
  '/step-images',
  requireAuth,
  stepImageUpload.array('images', 10),
  uploadController.uploadMultipleStepImages
);

export default uploadRouter;
