import { Button } from '@/components/ui/button';
import { getPublishedPosts } from '@/lib/api-client';
import Link from 'next/link';

export const revalidate = 300;

export default async function HomePage() {
  let posts: Awaited<ReturnType<typeof getPublishedPosts>>['data'] = [];
  try {
    const res = await getPublishedPosts({ limit: 10 });
    posts = res.data;
  } catch (_e) {
    // swallow for MVP; show empty/error state below
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Newsletter Home</h1>
      <div className="space-x-4 mb-6">
        <Link href="/subscribe">
          <Button>Subscribe</Button>
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="text-muted-foreground">No posts yet. Check back soon.</p>
      ) : (
        <ul className="space-y-4">
          {posts.map(p => (
            <li key={p.id} className="border rounded p-4">
              <h2 className="text-xl font-semibold">
                <Link href={`/posts/${p.id}`}>{p.title}</Link>
              </h2>
              <p className="text-sm text-gray-500">{new Date(p.publishedAt).toLocaleString()}</p>
              <p className="mt-2 text-gray-700">{p.content.slice(0, 160)}...</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
