import { Router } from 'express';

import {
  profileController,
  listUsersController,
  updateRoleController,
} from '../../controllers/user.controller.js';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/authorize.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

import { userIdSchema, updateRoleSchema } from '../../schemas/user.schema.js';

const router = Router();

router.get('/me', authenticate, profileController);

router.get('/', authenticate, authorize('ADMIN'), listUsersController);

router.patch(
  '/:id/role',
  authenticate,
  authorize('ADMIN'),
  validate(userIdSchema, 'params'),
  validate(updateRoleSchema),
  updateRoleController,
);

export default router;
