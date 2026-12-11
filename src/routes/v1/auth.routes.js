import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import { registerController, loginController } from '../../controllers/auth.controller.js';

import { validate } from '../../middlewares/validate.middleware.js';

import { registerSchema, loginSchema } from '../../schemas/auth.schema.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    error: 'Muitas tentativas. Tente novamente mais tarde.',
  },
});

router.post('/register', authLimiter, validate(registerSchema), registerController);

router.post('/login', authLimiter, validate(loginSchema), loginController);

export default router;
