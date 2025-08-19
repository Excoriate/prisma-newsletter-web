// Cron trigger worker for scheduled newsletter publishing
import { Hono } from 'hono';

const app = new Hono();

// Manual trigger for local testing (HTTP)
app.post('/api/publish-scheduled', async c => {
  try {
    const result = await publishScheduledAndSend();
    return c.json({ success: true, ...result });
  } catch (error) {
    console.error('Error processing scheduled newsletters:', error);
    return c.json({ success: false, message: 'Failed to process scheduled newsletters' }, 500);
  }
});

// Health check endpoint
app.get('/health', c => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Export default fetch handler for Hono
export default {
  fetch: app.fetch,
  // Cloudflare Cron Scheduled Event
  // FIXME: Couldn't test it entirely, due to time constraints.
  scheduled: async (_controller: ScheduledController, _env: Env, _ctx: ExecutionContext) => {
    try {
      await publishScheduledAndSend();
    } catch (error) {
      console.error('Scheduled run failed', error);
    }
  },
} satisfies ExportedHandler<Env>;

// Minimal Env typing for future secrets (DATABASE_URL, RESEND_API_KEY, etc.)
export interface Env {
  DATABASE_URL?: string;
  RESEND_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

// TODO: Pending to implement, If I have time! - Placeholder orchestration (to implement with packages/db and packages/email)
async function publishScheduledAndSend(): Promise<{ publishedCount: number; sentCount: number }> {
  // TODO: integrate with packages/db to:
  // 1) find due newsletters (status='scheduled' AND scheduled_at <= now())
  // 2) atomically mark as sent (or published) and stamp sent_at
  // 3) select active subscribers and fan-out emails via packages/email
  // 4) record delivery attempts (optional for MVP)
  const publishedCount = 0;
  const sentCount = 0;
  return { publishedCount, sentCount };
}
