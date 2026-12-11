import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import apiRoutes from './routes/v1/index.js';
import docsRoutes from './routes/docs.routes.js';

import { notFoundHandler } from './middlewares/not-found.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
  }),
);

app.use(express.json({ limit: '100kb' }));

app.get('/', (_req, res) => {
  return res.redirect('/docs/');
});

app.use('/docs', docsRoutes);

app.use('/api/v1', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
