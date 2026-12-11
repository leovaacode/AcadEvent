import { Router } from 'express';

import {
  myRegistrationsController,
  cancelRegistrationController,
  attendanceController,
} from '../../controllers/registration.controller.js';

import { issueCertificateController } from '../../controllers/certificate.controller.js';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/authorize.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

import { registrationIdSchema, attendanceSchema } from '../../schemas/registration.schema.js';

const router = Router();

router.get('/me', authenticate, myRegistrationsController);

router.delete(
  '/:id',
  authenticate,
  validate(registrationIdSchema, 'params'),
  cancelRegistrationController,
);

router.patch(
  '/:id/attendance',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(registrationIdSchema, 'params'),
  validate(attendanceSchema),
  attendanceController,
);

router.post(
  '/:id/certificate',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(registrationIdSchema, 'params'),
  issueCertificateController,
);

export default router;
