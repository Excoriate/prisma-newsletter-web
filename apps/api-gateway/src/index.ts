// API Gateway entry point using Hono on Cloudflare Workers
import { Hono } from 'hono';
import { logger } from 'hono/logger';

import corsMiddleware from './middleware/cors';
import errorHandler from './middleware/errorHandler';
import rateLimit from './middleware/rate-limit';
import registerRoutes from './routes';
import type { Bindings } from './types';

const app = new Hono<{ Bindings: Bindings }>();

// Global middleware
app.use('*', logger());
app.use('*', corsMiddleware);
app.use('*', rateLimit());

// Route groups
registerRoutes(app);

// Error handling (must be after routes)
app.onError(errorHandler);

export default app;
