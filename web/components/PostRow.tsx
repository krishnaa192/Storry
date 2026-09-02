import Link from 'next/link';
import type { Post } from '@/lib/types';
import { CONTENT_TYPE_LABELS } from '@/lib/types';
import { formatShortDate } from '@/lib/format';
import styles from './PostRow.module.css';

// A rule-divided row, not a shadowed card - used throughout the writing
// library and homepage lists per the "digital bookshelf" concept.
export default function PostRow({ post }: { post: Post }) {
  return (
    <Link href={`/writing/${post.slug}`} className={styles.row}>
      {post.coverImage && (
        <span className={styles.cover}>
          <img src={post.coverImage} alt="" />
        </span>
      )}
      <span className={styles.body}>
        <span className={`sans ${styles.meta}`}>
          {CONTENT_TYPE_LABELS[post.type]}
          {post.category ? ` · ${post.category.name}` : ''}
          {post.series ? ` · ${post.series.title}, ch. ${post.chapterNumber}` : ''}
        </span>
        <span className={styles.title}>{post.title}</span>
        {post.excerpt && <span className={styles.excerpt}>{post.excerpt}</span>}
        <span className={`sans ${styles.footer}`}>
          {formatShortDate(post.publishedAt)} · {post.readingTimeMinutes} min read
        </span>
      </span>
    </Link>
  );
}
