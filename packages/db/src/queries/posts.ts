import { and, desc, eq, gte, isNotNull, lt, lte, or } from 'drizzle-orm';
import { db } from '../client';
import { posts, users } from '../schema';

export type ListPublishedPostsOptions = {
  limit?: number;
  cursor?: string | null; // encoded as `${publishedAtISO}__${id}`
  from?: Date;
  to?: Date;
};

export type GetPublishedPostByIdOptions = {
  id: string;
};

function decodeCursor(cursor: string) {
  const [publishedAtIso, id] = cursor.split('__');
  if (!publishedAtIso || !id) return null;
  const publishedAt = new Date(publishedAtIso as string);
  if (Number.isNaN(publishedAt.getTime()) || !id) return null;
  return { publishedAt, id } as const;
}

function encodeCursor(
  publishedAt: Date | string | null | undefined,
  id: string | null | undefined,
) {
  if (!publishedAt || !id) return null;
  const iso = typeof publishedAt === 'string' ? publishedAt : publishedAt.toISOString();
  return `${iso}__${id}`;
}

export async function listPublishedPosts(options: ListPublishedPostsOptions = {}) {
  const limit = Math.min(Math.max(options.limit ?? 10, 1), 100);

  let baseWhere = and(eq(posts.status, 'published'), isNotNull(posts.publishedAt));

  // Add date range filters
  if (options.from) {
    baseWhere = and(baseWhere, gte(posts.publishedAt, options.from));
  }
  if (options.to) {
    baseWhere = and(baseWhere, lte(posts.publishedAt, options.to));
  }

  let where = baseWhere;
  const decoded = options.cursor ? decodeCursor(options.cursor) : null;
  if (decoded) {
    // For ordering (publishedAt DESC, id DESC), fetch rows where
    // (publishedAt < cursor.publishedAt) OR (publishedAt == cursor.publishedAt AND id < cursor.id)
    where = and(
      baseWhere,
      or(
        lt(posts.publishedAt, decoded.publishedAt),
        and(eq(posts.publishedAt, decoded.publishedAt), lt(posts.id, decoded.id)),
      ),
    );
  }

  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      status: posts.status,
      publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt,
      author: {
        id: users.id,
        name: users.name,
        email: users.email,
      },
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(where)
    .orderBy(desc(posts.publishedAt), desc(posts.id))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const data = hasMore ? rows.slice(0, limit) : rows;
  const last = data[data.length - 1];
  const nextCursor = hasMore ? encodeCursor(last?.publishedAt ?? null, last?.id ?? null) : null;

  return { data, nextCursor } as const;
}

export async function getPublishedPostById(options: GetPublishedPostByIdOptions) {
  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      status: posts.status,
      publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt,
      author: {
        id: users.id,
        name: users.name,
        email: users.email,
      },
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(
      and(eq(posts.id, options.id), eq(posts.status, 'published'), isNotNull(posts.publishedAt)),
    )
    .limit(1);

  return rows[0] ?? null;
}
