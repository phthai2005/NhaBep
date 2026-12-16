import { Router } from 'express';

import { optionalAuth, requireAuth } from '../auth/auth.middleware';
import recipesController from './recipes.controller';

const recipesRouter = Router();

recipesRouter.get('/', optionalAuth, recipesController.list);
recipesRouter.get('/:id', optionalAuth, recipesController.getById);
recipesRouter.post('/', requireAuth, recipesController.create);
recipesRouter.put('/:id', requireAuth, recipesController.update);
recipesRouter.patch(
  '/:id/visibility',
  requireAuth,
  recipesController.toggleVisibility
);
recipesRouter.post(
  '/:id/favorite',
  requireAuth,
  recipesController.toggleFavorite
);
recipesRouter.delete('/:id', requireAuth, recipesController.remove);

export default recipesRouter;
