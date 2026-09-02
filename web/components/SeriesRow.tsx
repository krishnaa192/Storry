import Link from 'next/link';
import type { SeriesSummary } from '@/lib/types';
import styles from './SeriesRow.module.css';

export default function SeriesRow({ series }: { series: SeriesSummary }) {
  return (
    <Link href={`/series/${series.slug}`} className={styles.row}>
      <span className={styles.title}>{series.title}</span>
      {series.description && <span className={styles.desc}>{series.description}</span>}
      <span className={`sans ${styles.status}`}>{series.status === 'ongoing' ? 'Ongoing' : 'Completed'}</span>
    </Link>
  );
}
