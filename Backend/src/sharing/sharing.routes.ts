import { Router } from 'express';

import { requireAuth } from '../auth/auth.middleware';
import sharingController from './sharing.controller';

const sharingRouter = Router();

sharingRouter.post('/', requireAuth, sharingController.createShare);
sharingRouter.get('/:code', sharingController.resolve);
sharingRouter.post('/:code/clone', requireAuth, sharingController.clone);

export default sharingRouter;
