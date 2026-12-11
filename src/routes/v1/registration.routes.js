import { Router } from 'express';

import {
  myRegistrationsController,
  cancelRegistrationController,
} from '../../controllers/registration.controller.js';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

import { registrationIdSchema } from '../../schemas/registration.schema.js';

const router = Router();

router.get('/me', authenticate, myRegistrationsController);

router.delete(
  '/:id',
  authenticate,
  validate(registrationIdSchema, 'params'),
  cancelRegistrationController,
);

export default router;
