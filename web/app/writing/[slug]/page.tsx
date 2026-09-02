import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPostBySlug } from '@/lib/api';
import { CONTENT_TYPE_LABELS } from '@/lib/types';
import { formatDate } from '@/lib/format';
import PostRow from '@/components/PostRow';
import ReadingProgress from './ReadingProgress';
import ShareButton from './ShareButton';
import styles from './page.module.css';

export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const { post } = await getPostBySlug(params.slug);
    const description = post.excerpt || undefined;
    return {
      title: post.title,
      description,
      alternates: { canonical: `/writing/${post.slug}` },
      openGraph: {
        title: post.title,
        description,
        type: 'article',
        images: post.coverImage ? [{ url: post.coverImage }] : undefined,
        siteName: 'Krishna Upadhyay',
      },
      twitter: {
        card: post.coverImage ? 'summary_large_image' : 'summary',
        title: post.title,
        description,
      },
    };
  } catch {
    return {};
  }
}

function contentClass(type: string) {
  if (type === 'poetry') return 'prose prose--poetry';
  if (type === 'quote') return 'prose prose--quote';
  return 'prose';
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const data = await getPostBySlug(params.slug).catch(() => null);
  if (!data) notFound();
  const { post, previous, next, related } = data;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    description: post.excerpt,
    author: { '@type': 'Person', name: 'Krishna Upadhyay' },
  };

  return (
    <>
      <ReadingProgress />
      <article className={styles.article}>
        <p className={`sans ${styles.meta}`}>
          {CONTENT_TYPE_LABELS[post.type]} · {post.readingTimeMinutes} min read
        </p>
        <h1 className={styles.title}>{post.title}</h1>
        <div className={`sans ${styles.subMeta}`}>
          <span>{formatDate(post.publishedAt)}</span>
          <ShareButton title={post.title} />
        </div>

        {post.series && (
          <p className={`sans ${styles.seriesNote}`}>
            Chapter {post.chapterNumber} of{' '}
            <Link href={`/series/${post.series.slug}`}>{post.series.title}</Link>
          </p>
        )}

        <div className={contentClass(post.type)} dangerouslySetInnerHTML={{ __html: post.content }} />

        {post.tags.length > 0 && (
          <div className={`sans ${styles.tags}`}>
            {post.tags.map((tag) => (
              <Link key={tag.id} href={`/writing?tag=${tag.slug}`} className={styles.tag}>
                {tag.name}
              </Link>
            ))}
          </div>
        )}

        <nav className={`sans ${styles.adjacentNav}`} aria-label="Adjacent posts">
          {previous ? (
            <Link href={`/writing/${previous.slug}`} className={styles.adjacentLink}>
              <span className={styles.adjacentLabel}>Previous</span>
              <span className={styles.adjacentTitle}>{previous.title}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/writing/${next.slug}`} className={styles.adjacentLink}>
              <span className={styles.adjacentLabel}>Next</span>
              <span className={styles.adjacentTitle}>{next.title}</span>
            </Link>
          ) : <span />}
        </nav>
      </article>

      {related.length > 0 && (
        <div className={styles.related}>
          <h2 className={styles.relatedTitle}>Related writing</h2>
          <div className="rule-list">
            {related.map((p) => (
              <PostRow key={p.id} post={p} />
            ))}
          </div>
        </div>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
