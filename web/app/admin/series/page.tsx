'use client';

import { useEffect, useState } from 'react';
import AdminShell from '../AdminShell';
import { getToken } from '@/lib/auth';
import { adminCreateSeries, adminDeleteSeries, adminListSeries, adminUpdateSeries } from '@/lib/api';
import type { SeriesSummary } from '@/lib/types';
import styles from '../admin.module.css';

export default function AdminSeriesPage() {
  const [series, setSeries] = useState<SeriesSummary[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  function load() {
    const token = getToken();
    if (!token) return;
    adminListSeries(token).then(setSeries);
  }
  useEffect(load, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token || !title.trim()) return;
    try {
      await adminCreateSeries(token, { title, description: description || undefined });
      setTitle('');
      setDescription('');
      load();
    } catch (e: any) {
      setError(e?.message || 'Could not create series.');
    }
  }

  async function toggleStatus(s: SeriesSummary) {
    const token = getToken();
    if (!token) return;
    await adminUpdateSeries(token, s.id, { status: s.status === 'ongoing' ? 'completed' : 'ongoing' });
    load();
  }

  async function onDelete(s: SeriesSummary) {
    const token = getToken();
    if (!token) return;
    if (!confirm(`Delete "${s.title}"? Chapters will be unlinked, not deleted.`)) return;
    await adminDeleteSeries(token, s.id);
    load();
  }

  return (
    <AdminShell>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>Series</h1>
      </div>

      <form onSubmit={onCreate} style={{ maxWidth: '28rem', marginBottom: '2.5rem' }}>
        {error && <p className={styles.error}>{error}</p>}
        <div className="field">
          <label htmlFor="seriesTitle">New series title</label>
          <input id="seriesTitle" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="seriesDesc">Description</label>
          <textarea id="seriesDesc" value={description} onChange={(e) => setDescription(e.target.value)} style={{ minHeight: '4rem' }} />
        </div>
        <button className="btn btn-primary sans" type="submit">Create series</button>
      </form>

      {series.length === 0 ? (
        <p className={styles.emptyState}>No series yet.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr><th>Title</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {series.map((s) => (
              <tr key={s.id}>
                <td>{s.title}</td>
                <td><span className={styles.badge}>{s.status}</span></td>
                <td>
                  <div className={styles.rowActions}>
                    <button className="btn btn-small btn-secondary" onClick={() => toggleStatus(s)}>
                      Mark {s.status === 'ongoing' ? 'completed' : 'ongoing'}
                    </button>
                    <button className="btn btn-small btn-danger" onClick={() => onDelete(s)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminShell>
  );
}
