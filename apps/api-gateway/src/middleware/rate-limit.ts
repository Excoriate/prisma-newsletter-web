import type { Context, Next } from 'hono';

// TODO: Placeholder rate limiter. Replace with KV/Durable Object-backed limiter when ready. Due to time constraints, I'm not implementing it.
export const rateLimit = () => async (_c: Context, next: Next) => {
  await next();
};

export default rateLimit;
