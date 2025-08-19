import { Hono } from 'hono';

const webhooks = new Hono();

webhooks.post('/api/webhooks/resend', async c => {
  // TODO: Verify signature and process events
  return c.json({ ok: true });
});

export default webhooks;
