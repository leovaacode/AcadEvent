import { Router } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';

import openapi from '../docs/openapi.js';

const router = Router();

router.get('/openapi.json', (_req, res) => {
  return res.status(200).json(openapi);
});

router.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", 'data:'],
      upgradeInsecureRequests: null,
    },
  }),
);

router.use(
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customSiteTitle: 'AcadEvent | Documentação da API',
    swaggerOptions: {
      persistAuthorization: false,
      docExpansion: 'none',
      displayRequestDuration: true,
      filter: true,
      validatorUrl: null,
    },
  }),
);

export default router;
