import { getPublishedPosts } from '@/lib/api-client';
import Link from 'next/link';

export const revalidate = 300;

export default async function PostsIndexPage() {
  const res = await getPublishedPosts({ limit: 20 });
  const posts = res.data;
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">All Posts</h1>
      <ul className="space-y-3">
        {posts.map(p => (
          <li key={p.id}>
            <Link href={`/posts/${p.id}`} className="text-blue-600 underline">
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
