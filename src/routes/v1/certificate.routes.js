import { Router } from 'express';

import {
  myCertificatesController,
  validateCertificateController,
} from '../../controllers/certificate.controller.js';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

import { certificateCodeSchema } from '../../schemas/certificate.schema.js';

const router = Router();

router.get('/me', authenticate, myCertificatesController);

router.get(
  '/validate/:code',
  validate(certificateCodeSchema, 'params'),
  validateCertificateController,
);

export default router;
