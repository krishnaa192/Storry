import { getSeriesList } from '@/lib/api';
import SeriesRow from '@/components/SeriesRow';

export const revalidate = 0;
export const metadata = { title: 'Series' };

export default async function SeriesPage() {
  const series = await getSeriesList().catch(() => []);
  return (
    <div className="container" style={{ padding: '3.5rem 0 4rem' }}>
      <h1 style={{ fontSize: '2.4rem', marginBottom: '2rem' }}>Series</h1>
      {series.length === 0 ? (
        <p className="sans" style={{ color: 'var(--ash)' }}>No series yet.</p>
      ) : (
        <div className="rule-list">
          {series.map((s) => (
            <SeriesRow key={s.id} series={s} />
          ))}
        </div>
      )}
    </div>
  );
}
