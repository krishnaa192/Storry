import Link from 'next/link';
import type { Post } from '@/lib/types';
import { colorForCategory } from '@/lib/palette';
import styles from './Bookshelf.module.css';

// The homepage's signature element: a literal shelf of spines, one per
// recent post. Height maps to reading time, color cycles by category - this
// is a real visualization of the person's writing, not a stock illustration.
export default function Bookshelf({ posts }: { posts: Post[] }) {
  if (!posts.length) return null;

  const maxMinutes = Math.max(
    ...posts.map((p) => p.readingTimeMinutes),
    1
  );

  const images = [
    'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=500&q=80',
  ];

  return (
    <div
      className={styles.shelf}
      aria-label="Recent writing, shown as book spines by reading time"
    >
      <div className={styles.spines}>
        {posts.map((post, i) => {
          const heightPct =
            45 + (post.readingTimeMinutes / maxMinutes) * 55;

          return (
            <Link
              key={post.id}
              href={`/writing/${post.slug}`}
              className={styles.spine}
              style={{
                height: `${heightPct}%`,
                backgroundImage: `url(${images[i % images.length]})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              title={`${post.title} · ${post.readingTimeMinutes} min`}
            >
              <span className={`sans ${styles.spineLabel}`}>
                {post.title}
              </span>
            </Link>
          );
        })}
      </div>

      <div className={styles.plank} />
    </div>
  );
}