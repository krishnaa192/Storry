import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getSeriesBySlug } from '@/lib/api';
import styles from './page.module.css';

export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const series = await getSeriesBySlug(params.slug);
    return {
      title: series.title,
      description: series.description || undefined,
      alternates: { canonical: `/series/${series.slug}` },
    };
  } catch {
    return {};
  }
}

export default async function SeriesDetailPage({ params }: { params: { slug: string } }) {
  const series = await getSeriesBySlug(params.slug).catch(() => null);
  if (!series) notFound();

  return (
    <div>
      <div className={styles.head}>
        <p className={`sans ${styles.status}`}>{series.status === 'ongoing' ? 'Ongoing series' : 'Completed series'}</p>
        <h1 className={styles.title}>{series.title}</h1>
        {series.description && <p className={styles.desc}>{series.description}</p>}
      </div>
      <div className={styles.chapters}>
        <div className="rule-list">
          {series.chapters.map((chapter) => (
            <Link key={chapter.id} href={`/writing/${chapter.slug}`} className={styles.chapterRow}>
              <span className={styles.chapterNum}>
                Chapter {String(chapter.chapterNumber).padStart(2, '0')}
              </span>
              <span className={styles.chapterTitle}>{chapter.title}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
