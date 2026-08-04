import express from 'express';
import helmet from 'helmet';
import { corsMiddleware } from './middleware/cors.middleware';
import { requestLogger } from './middleware/logging.middleware';
import { rateLimit } from './middleware/rate-limit.middleware';
import { errorHandler } from './middleware/error-handler.middleware';
import { router as apiRouter } from './routes';

export const app = express();
app.use(helmet());
app.use(corsMiddleware);
app.use(express.json({ limit: '2mb' }));
app.use(requestLogger);
app.use(rateLimit(200));
app.use('/api', apiRouter);
app.use(errorHandler);
