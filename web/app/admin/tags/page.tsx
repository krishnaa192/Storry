'use client';

import { useEffect, useState } from 'react';
import AdminShell from '../AdminShell';
import { getToken } from '@/lib/auth';
import { adminCreateTag, adminDeleteTag, adminListTags } from '@/lib/api';
import type { Tag } from '@/lib/types';
import styles from '../admin.module.css';

export default function AdminTagsPage() {
  const [items, setItems] = useState<Tag[]>([]);
  const [name, setName] = useState('');

  function load() {
    const token = getToken();
    if (!token) return;
    adminListTags(token).then(setItems);
  }
  useEffect(load, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token || !name.trim()) return;
    await adminCreateTag(token, name);
    setName('');
    load();
  }

  async function onDelete(id: string) {
    const token = getToken();
    if (!token) return;
    await adminDeleteTag(token, id);
    load();
  }

  return (
    <AdminShell>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>Tags</h1>
      </div>
      <form onSubmit={onCreate} style={{ display: 'flex', gap: '0.75rem', maxWidth: '26rem', marginBottom: '2rem' }}>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="New tag name" style={{ flex: 1, padding: '0.6rem 0.7rem', border: '1px solid var(--rule)', borderRadius: 2 }} />
        <button className="btn btn-primary sans" type="submit">Add</button>
      </form>
      {items.length === 0 ? (
        <p className={styles.emptyState}>No tags yet.</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          {items.map((t) => (
            <span key={t.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--rule)', borderRadius: 2, padding: '0.3rem 0.4rem 0.3rem 0.7rem', fontSize: '0.85rem' }}>
              {t.name}
              <button className="sans" onClick={() => onDelete(t.id)} style={{ background: 'none', border: 'none', color: 'var(--error)', padding: '0 0.3rem' }}>×</button>
            </span>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
