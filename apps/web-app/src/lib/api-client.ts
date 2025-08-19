export type PublishedPost = {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
};

export type PostsResponse = { data: PublishedPost[]; nextCursor: string | null };

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8787';

export async function getPublishedPosts(params: { limit?: number; cursor?: string | null } = {}) {
  const qs = new URLSearchParams();
  qs.set('status', 'published');
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.cursor) qs.set('cursor', params.cursor);

  const res = await fetch(`${BASE_URL}/api/posts?${qs.toString()}`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Failed to load posts: ${res.status}`);
  return (await res.json()) as PostsResponse;
}
