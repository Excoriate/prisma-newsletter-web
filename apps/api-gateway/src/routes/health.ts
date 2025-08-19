import { Hono } from 'hono';

const health = new Hono();

health.get('/api/health', c => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

export default health;
