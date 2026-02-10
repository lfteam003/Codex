import express from 'express';
import pinoHttp from 'pino-http';
import { logger } from './config/logger';
import { emailRouter } from './routes/emailRoutes';
import { shopifyRouter } from './routes/shopifyRoutes';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

app.use(express.json());
app.use(pinoHttp({ logger }));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(emailRouter);
app.use(shopifyRouter);
app.use(errorHandler);
