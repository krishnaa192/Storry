'use client';

import { useEffect, useState } from 'react';
import AdminShell from '../AdminShell';
import { getToken } from '@/lib/auth';
import { adminCreateCategory, adminDeleteCategory, adminListCategories } from '@/lib/api';
import type { Category } from '@/lib/types';
import styles from '../admin.module.css';

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState('');

  function load() {
    const token = getToken();
    if (!token) return;
    adminListCategories(token).then(setItems);
  }
  useEffect(load, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token || !name.trim()) return;
    await adminCreateCategory(token, name);
    setName('');
    load();
  }

  async function onDelete(id: string) {
    const token = getToken();
    if (!token) return;
    await adminDeleteCategory(token, id);
    load();
  }

  return (
    <AdminShell>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>Categories</h1>
      </div>
      <form onSubmit={onCreate} style={{ display: 'flex', gap: '0.75rem', maxWidth: '26rem', marginBottom: '2rem' }}>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" style={{ flex: 1, padding: '0.6rem 0.7rem', border: '1px solid var(--rule)', borderRadius: 2 }} />
        <button className="btn btn-primary sans" type="submit">Add</button>
      </form>
      {items.length === 0 ? (
        <p className={styles.emptyState}>No categories yet.</p>
      ) : (
        <table className={styles.table}>
          <thead><tr><th>Name</th><th></th></tr></thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td><button className="btn btn-small btn-danger" onClick={() => onDelete(c.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminShell>
  );
}
