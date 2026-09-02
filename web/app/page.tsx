import Link from 'next/link';
import { getFeatured, getLatest, getSeriesList, getWriting } from '@/lib/api';
import { CONTENT_TYPE_LABELS } from '@/lib/types';
import { formatShortDate } from '@/lib/format';
import Bookshelf from '@/components/Bookshelf';
import PostRow from '@/components/PostRow';
import TypeShelf from '@/components/TypeShelf';
import SeriesRow from '@/components/SeriesRow';
import styles from './page.module.css';
import { colorForCategory } from '@/lib/palette';
export const revalidate = 0;

export default async function HomePage() {
  const [featured, latest, recentForShelf, series] = await Promise.all([
    getFeatured(3).catch(() => []),
    getLatest(6).catch(() => []),
    getWriting({ sort: 'newest', limit: 14 }).catch(() => ({ items: [] as any[] })),
    getSeriesList().catch(() => []),
  ]);

  return (
    <div className="container">
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.name}>Krishna Upadhyay</h1>
          <p className={styles.tagline}>Stories, poems, thoughts, and things worth putting into words.</p>
          <div className={`sans ${styles.heroActions}`}>
            <Link href="/writing" className="btn btn-primary">Explore writing</Link>
            <Link href="/about" className="btn btn-secondary">About me</Link>
          </div>
        </div>
       <div className={styles.heroVisual}>
  <div className={styles.imageCollage}>
    <div className={`${styles.collageImage} ${styles.imageOne}`}>
      <img
        src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=85"
        alt=""
      />
    </div>

    <div className={`${styles.collageImage} ${styles.imageTwo}`}>
      <img
        src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=85"
        alt=""
      />
    </div>

    <div className={`${styles.collageImage} ${styles.imageThree}`}>
      <img
        src="https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=85"
        alt=""
      />
    </div>

    <div className={`${styles.collageImage} ${styles.imageFour}`}>
      <img
        src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85"
        alt=""
      />
    </div>

    <div className={styles.collageNote}>
      <span>words</span>
      <span>thoughts</span>
      <span>stories</span>
    </div>
  </div>
</div>
      </section>

      {featured.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Featured writing</h2>
          </div>
          <div className={styles.featuredGrid}>
            {featured.map((post, i) => (
              <Link key={post.id} href={`/writing/${post.slug}`} className={styles.featuredItem}>
                <span className={styles.featuredCover}>
                  {post.coverImage ? (
                    <img src={post.coverImage} alt="" />
                  ) : (
                    <span
                      className={styles.featuredCoverFallback}
                      style={{ background: colorForCategory(post.category?.name, i) }}
                    >
                      <span className={styles.featuredCoverFallbackLabel}>
                        {CONTENT_TYPE_LABELS[post.type]}
                      </span>
                    </span>
                  )}
                </span>
                <span className={`sans ${styles.featuredMeta}`}>
                  {CONTENT_TYPE_LABELS[post.type]} · {formatShortDate(post.publishedAt)}
                </span>
                <span className={styles.featuredTitle}>{post.title}</span>
                {post.excerpt && <span className={styles.featuredExcerpt}>{post.excerpt}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Latest writing</h2>
          <Link href="/writing" className={`sans ${styles.sectionLink}`}>View all</Link>
        </div>
        <div className="rule-list">
          {latest.map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Explore by type</h2>
        </div>
        <TypeShelf />
      </section>

      {series.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Series</h2>
            <Link href="/series" className={`sans ${styles.sectionLink}`}>View all</Link>
          </div>
          <div className="rule-list">
            {series.slice(0, 3).map((s) => (
              <SeriesRow key={s.id} series={s} />
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.about}>
          <h2 className={styles.sectionTitle}>About</h2>
          <p className={styles.aboutQuote}>
            I write to understand things I can&apos;t otherwise. This is where all of it lives —
            stories, poems, half-formed thoughts, and the occasional essay — in one place,
            regardless of what shape it takes. <Link href="/about" className="sans">Read the full story</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
