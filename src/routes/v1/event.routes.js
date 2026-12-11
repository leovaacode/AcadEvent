import { Router } from 'express';

import {
  createEventController,
  listEventsController,
  getEventController,
  updateEventController,
  deleteEventController,
} from '../../controllers/event.controller.js';

import {
  registerForEventController,
  participantsController,
} from '../../controllers/registration.controller.js';

import { authenticate } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/authorize.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

import {
  createEventSchema,
  updateEventSchema,
  eventIdSchema,
  listEventsSchema,
} from '../../schemas/event.schema.js';

import {
  uploadEventImageController,
  removeEventImageController,
} from '../../controllers/upload.controller.js';

import { uploadSingleImage } from '../../middlewares/upload.middleware.js';

const router = Router();

router.get('/', validate(listEventsSchema, 'query'), listEventsController);

router.get('/:id', validate(eventIdSchema, 'params'), getEventController);

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(createEventSchema),
  createEventController,
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(eventIdSchema, 'params'),
  validate(updateEventSchema),
  updateEventController,
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(eventIdSchema, 'params'),
  deleteEventController,
);

router.post(
  '/:id/register',
  authenticate,
  validate(eventIdSchema, 'params'),
  registerForEventController,
);

router.get(
  '/:id/participants',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(eventIdSchema, 'params'),
  participantsController,
);

router.post(
  '/:id/image',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(eventIdSchema, 'params'),
  uploadSingleImage,
  uploadEventImageController,
);

router.delete(
  '/:id/image',
  authenticate,
  authorize('ADMIN', 'ORGANIZER'),
  validate(eventIdSchema, 'params'),
  removeEventImageController,
);

export default router;
