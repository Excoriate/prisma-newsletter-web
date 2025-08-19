import { Hono } from 'hono';
import type { Bindings } from '../types';

const subscribers = new Hono<{ Bindings: Bindings }>();

subscribers.post('/api/subscribe', async c => {
  // TODO: Implement subscription logic
  return c.json({ message: 'Subscribed successfully' });
});

subscribers.post('/api/unsubscribe', async c => {
  // TODO: Implement unsubscribe logic
  return c.json({ message: 'Unsubscribed successfully' });
});

export default subscribers;
