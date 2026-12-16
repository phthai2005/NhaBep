import { Router } from 'express';

import authController from './auth.controller';
import { requireAuth } from './auth.middleware';

const authRouter = Router();

authRouter.post('/register', authController.register);
authRouter.post('/login', authController.login);
authRouter.get('/me', requireAuth, authController.me);
authRouter.patch('/me', requireAuth, authController.updateProfile);

export default authRouter;
