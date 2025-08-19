import { getPublishedPostById, listPublishedPosts } from '@/db';
import { Hono } from 'hono';
import { z } from 'zod';
import { NotFoundError } from '../middleware/errorHandler';
import { validateParam, validateQuery } from '../middleware/validation';
import type { Bindings } from '../types';

const posts = new Hono<{ Bindings: Bindings }>();

// Validation schemas
const listQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform(v => (v ? Number(v) : undefined))
    .refine(
      v => v === undefined || (Number.isFinite(v) && v > 0 && v <= 100),
      'Limit must be between 1 and 100',
    ),
  cursor: z.string().optional(),
  status: z.enum(['published']).optional().default('published'),
  from: z
    .string()
    .optional()
    .transform(v => (v ? new Date(v) : undefined))
    .refine(
      v => v === undefined || !Number.isNaN(v.getTime()),
      'Invalid from date format (ISO 8601 required)',
    ),
  to: z
    .string()
    .optional()
    .transform(v => (v ? new Date(v) : undefined))
    .refine(
      v => v === undefined || !Number.isNaN(v.getTime()),
      'Invalid to date format (ISO 8601 required)',
    ),
});

const getPostParamSchema = z.object({
  id: z.string().uuid('Invalid post ID format'),
});

// GET /api/posts - List published posts with filtering and pagination
posts.get('/api/posts', validateQuery(listQuerySchema), async c => {
  const { limit, cursor, from, to } = c.req.valid('query');

  try {
    const args: { limit?: number; cursor?: string | null; from?: Date; to?: Date } = {};
    if (typeof limit === 'number') args.limit = limit;
    if (typeof cursor === 'string') args.cursor = cursor;
    if (from instanceof Date) args.from = from;
    if (to instanceof Date) args.to = to;

    const result = await listPublishedPosts(args);

    // Set cache headers for public content
    c.header('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');

    return c.json({
      data: result.data,
      nextCursor: result.nextCursor,
    });
  } catch (error) {
    console.error('Error listing posts:', error);
    throw new Error('Failed to retrieve posts');
  }
});

// GET /api/posts/:id - Get individual published post
posts.get('/api/posts/:id', validateParam(getPostParamSchema), async c => {
  const { id } = c.req.valid('param');

  try {
    const post = await getPublishedPostById({ id });

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    // Set cache headers for public content
    c.header('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

    // Generate ETag based on post content and last update
    const etagValue = `"${id}-${new Date(post.updatedAt).getTime()}"`;
    c.header('ETag', etagValue);

    // Handle If-None-Match for 304 responses
    const ifNoneMatch = c.req.header('If-None-Match');
    if (ifNoneMatch === etagValue) {
      return new Response(null, { status: 304 });
    }

    return c.json({
      id: post.id,
      title: post.title,
      content: post.content,
      status: post.status,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      author: post.author,
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    console.error('Error retrieving post:', error);
    throw new Error('Failed to retrieve post');
  }
});

// POST /api/posts - Create post (placeholder for future implementation)
posts.post('/api/posts', async c => {
  // TODO: Create post using core/db packages
  return c.json({ message: 'Post created' }, 201);
});

export default posts;
