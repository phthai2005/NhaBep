import { Router } from 'express';

import { optionalAuth } from '../auth/auth.middleware';
import ingredientsController from './ingredients.controller';

const ingredientsRouter = Router();

ingredientsRouter.get('/units', ingredientsController.getUnits);
ingredientsRouter.post('/normalize', ingredientsController.normalize);
ingredientsRouter.post(
  '/match-recipes',
  optionalAuth,
  ingredientsController.matchRecipes
);

export default ingredientsRouter;
