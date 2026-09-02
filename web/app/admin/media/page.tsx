'use client';

import { useEffect, useRef, useState } from 'react';
import AdminShell from '../AdminShell';
import { getToken } from '@/lib/auth';
import { adminDeleteMedia, adminListMedia, adminUploadMedia, mediaFileUrl } from '@/lib/api';
import type { Media } from '@/lib/types';
import { formatFileSize } from '@/lib/format';
import styles from '../admin.module.css';

export default function AdminMediaPage() {
  const [items, setItems] = useState<Media[]>([]);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function load() {
    const token = getToken();
    if (!token) return;
    adminListMedia(token).then(setItems);
  }
  useEffect(load, []);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const token = getToken();
    const file = e.target.files?.[0];
    if (!token || !file) return;
    setUploading(true);
    try {
      await adminUploadMedia(token, file);
      load();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function onDelete(id: string) {
    const token = getToken();
    if (!token) return;
    if (!confirm('Delete this media file? Posts using it will show a broken link.')) return;
    await adminDeleteMedia(token, id);
    load();
  }

  function copyUrl(item: Media) {
    navigator.clipboard.writeText(mediaFileUrl(item.url));
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const filtered = q ? items.filter((i) => i.filename.toLowerCase().includes(q.toLowerCase())) : items;

  return (
    <AdminShell>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>Media library</h1>
        <label className="btn btn-primary sans" style={{ cursor: 'pointer' }}>
          {uploading ? 'Uploading…' : 'Upload file'}
          <input ref={fileRef} type="file" onChange={onUpload} style={{ display: 'none' }} disabled={uploading} accept="image/*,audio/*,video/*" />
        </label>
      </div>

      <input
        type="text"
        placeholder="Search media…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ padding: '0.5rem 0.75rem', border: '1px solid var(--rule)', borderRadius: 2, marginBottom: '1.5rem', width: '18rem' }}
      />

      {filtered.length === 0 ? (
        <p className={styles.emptyState}>No media uploaded yet.</p>
      ) : (
        <div className={styles.mediaGrid}>
          {filtered.map((item) => (
            <div key={item.id} className={styles.mediaItem}>
              {item.type === 'image' ? (
                <img src={mediaFileUrl(item.url)} alt={item.altText || ''} className={styles.mediaThumb} />
              ) : (
                <div className={styles.mediaThumb} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--ash)' }}>
                  {item.type}
                </div>
              )}
              <div className={styles.mediaMeta}>
                <span>{formatFileSize(item.size)}</span>
                <span style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => copyUrl(item)} style={{ background: 'none', border: 'none', color: 'var(--moss-deep)' }}>
                    {copiedId === item.id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button onClick={() => onDelete(item.id)} style={{ background: 'none', border: 'none', color: 'var(--error)' }}>
                    Delete
                  </button>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
