import type { Hono } from 'hono';
import type { Bindings } from '../types';
import health from './health';
import posts from './posts';
import subscribers from './subscribers';
import webhooks from './webhooks';

export const registerRoutes = (app: Hono<{ Bindings: Bindings }>) => {
  app.route('/', health);
  app.route('/', posts);
  app.route('/', subscribers);
  app.route('/', webhooks);
};

export default registerRoutes;
