'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AdminShell from '../AdminShell';
import { adminDeletePost, adminListPosts, adminPublishPost, adminUnpublishPost } from '@/lib/api';
import { getToken } from '@/lib/auth';
import type { Post, PostStatus } from '@/lib/types';
import { formatShortDate } from '@/lib/format';
import styles from '../admin.module.css';

const STATUS_CLASS: Record<PostStatus, string> = {
  published: 'badgePublished',
  draft: 'badgeDraft',
  scheduled: 'badgeScheduled',
};

function AdminPostsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const statusFilter = (searchParams.get('status') as PostStatus | null) || undefined;
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    adminListPosts(token, statusFilter).then((data) => {
      setPosts(data);
      setLoading(false);
    });
  }

  useEffect(load, [statusFilter]);

  async function onPublish(id: string) {
    const token = getToken();
    if (!token) return;
    await adminPublishPost(token, id);
    load();
  }
  async function onUnpublish(id: string) {
    const token = getToken();
    if (!token) return;
    await adminUnpublishPost(token, id);
    load();
  }
  async function onDelete(id: string, title: string) {
    const token = getToken();
    if (!token) return;
    if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
    await adminDeletePost(token, id);
    load();
  }

  return (
    <AdminShell>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>{statusFilter === 'draft' ? 'Drafts' : 'Posts'}</h1>
        <Link href="/admin/posts/new" className="btn btn-primary sans">New post</Link>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[undefined, 'draft', 'scheduled', 'published'].map((s) => (
          <button
            key={s || 'all'}
            className={`btn btn-small ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => router.push(s ? `/admin/posts?status=${s}` : '/admin/posts')}
          >
            {s ? s[0].toUpperCase() + s.slice(1) : 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <p className={styles.emptyState}>Loading…</p>
      ) : posts.length === 0 ? (
        <p className={styles.emptyState}>Nothing here yet. Create your first post to get started.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr><th>Title</th><th>Type</th><th>Status</th><th>Updated</th><th></th></tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><Link href={`/admin/posts/${post.id}/edit`}>{post.title}</Link></td>
                <td style={{ textTransform: 'capitalize' }}>{post.type}</td>
                <td><span className={`${styles.badge} ${styles[STATUS_CLASS[post.status]]}`}>{post.status}</span></td>
                <td>{formatShortDate(post.updatedAt)}</td>
                <td>
                  <div className={styles.rowActions}>
                    {post.status === 'published' ? (
                      <button className="btn btn-small btn-secondary" onClick={() => onUnpublish(post.id)}>Unpublish</button>
                    ) : (
                      <button className="btn btn-small btn-secondary" onClick={() => onPublish(post.id)}>Publish</button>
                    )}
                    <button className="btn btn-small btn-danger" onClick={() => onDelete(post.id, post.title)}>Delete</button>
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

export default function AdminPostsPage() {
  return (
    <Suspense fallback={null}>
      <AdminPostsInner />
    </Suspense>
  );
}
