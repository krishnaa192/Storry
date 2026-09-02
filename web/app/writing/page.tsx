import Link from 'next/link';
import { getWriting } from '@/lib/api';
import { CONTENT_TYPE_PLURAL, type ContentType } from '@/lib/types';
import PostRow from '@/components/PostRow';
import SortSelect from './SortSelect';
import styles from './page.module.css';

export const revalidate = 0;
export const metadata = { title: 'Writing' };

const TYPES: ContentType[] = ['story', 'poetry', 'thought', 'essay', 'quote'];

function buildQuery(params: Record<string, string | undefined>, overrides: Record<string, string | undefined>) {
  const merged = { ...params, ...overrides };
  const qs = new URLSearchParams();
  Object.entries(merged).forEach(([k, v]) => {
    if (v) qs.set(k, v);
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export default async function WritingPage({
  searchParams,
}: {
  searchParams: { type?: string; q?: string; sort?: string; page?: string; category?: string; tag?: string; series?: string };
}) {
  const page = Number(searchParams.page || 1);
  const { items, total, totalPages } = await getWriting({
    type: searchParams.type,
    q: searchParams.q,
    sort: searchParams.sort,
    page,
    category: searchParams.category,
    tag: searchParams.tag,
    series: searchParams.series,
  }).catch(() => ({ items: [], total: 0, totalPages: 0 }));

  return (
    <div className="container">
      <div className={styles.head}>
        <h1 className={styles.title}>Writing</h1>
        {searchParams.q && <p className="sans">Results for &ldquo;{searchParams.q}&rdquo;</p>}
      </div>

      <div className={`${styles.controls} sans`}>
        <div className={styles.filters}>
          <Link
            href={`/writing${buildQuery(searchParams, { type: undefined, page: undefined })}`}
            className={`${styles.filterLink} ${!searchParams.type ? styles.filterLinkActive : ''}`}
          >
            All
          </Link>
          {TYPES.map((t) => (
            <Link
              key={t}
              href={`/writing${buildQuery(searchParams, { type: t, page: undefined })}`}
              className={`${styles.filterLink} ${searchParams.type === t ? styles.filterLinkActive : ''}`}
            >
              {CONTENT_TYPE_PLURAL[t]}
            </Link>
          ))}
        </div>

        <form action="/writing" method="get" className={styles.sortForm}>
          {searchParams.type && <input type="hidden" name="type" value={searchParams.type} />}
          {searchParams.q && <input type="hidden" name="q" value={searchParams.q} />}
          <SortSelect defaultValue={searchParams.sort || 'newest'} />
        </form>
      </div>

      {items.length === 0 ? (
        <p className={`sans ${styles.empty}`}>Nothing here yet — check back soon.</p>
      ) : (
        <div className="rule-list">
          {items.map((post) => (
            <PostRow key={post.id} post={post} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className={`sans ${styles.pagination}`}>
          {page > 1 && (
            <Link href={`/writing${buildQuery(searchParams, { page: String(page - 1) })}`}>Previous</Link>
          )}
          <span>
            Page {page} of {totalPages} · {total} pieces
          </span>
          {page < totalPages && (
            <Link href={`/writing${buildQuery(searchParams, { page: String(page + 1) })}`}>Next</Link>
          )}
        </div>
      )}
    </div>
  );
}
