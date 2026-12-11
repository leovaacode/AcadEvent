import { Router } from 'express';

import { apiInfoController, healthController } from '../../controllers/health.controller.js';

const router = Router();

router.get('/', apiInfoController);
router.get('/health', healthController);

export default router;
