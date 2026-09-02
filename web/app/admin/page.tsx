'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminShell from './AdminShell';
import { adminGetDashboard } from '@/lib/api';
import { getToken } from '@/lib/auth';
import type { DashboardStats } from '@/lib/types';
import { formatShortDate } from '@/lib/format';
import styles from './admin.module.css';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    adminGetDashboard(token).then(setStats).catch(() => {});
  }, []);

  return (
    <AdminShell>
      <div className={styles.pageHead}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <Link href="/admin/posts/new" className="btn btn-primary sans">New post</Link>
      </div>

      {stats && (
        <>
          <div className={styles.statGrid}>
            <div className={styles.statCell}>
              <div className={styles.statValue}>{stats.totalPosts}</div>
              <div className={styles.statLabel}>Total posts</div>
            </div>
            <div className={styles.statCell}>
              <div className={styles.statValue}>{stats.publishedPosts}</div>
              <div className={styles.statLabel}>Published</div>
            </div>
            <div className={styles.statCell}>
              <div className={styles.statValue}>{stats.draftPosts}</div>
              <div className={styles.statLabel}>Drafts</div>
            </div>
            <div className={styles.statCell}>
              <div className={styles.statValue}>{stats.scheduledPosts}</div>
              <div className={styles.statLabel}>Scheduled</div>
            </div>
            <div className={styles.statCell}>
              <div className={styles.statValue}>{stats.totalViews}</div>
              <div className={styles.statLabel}>Total views</div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Most viewed</h2>
          <table className={styles.table} style={{ marginBottom: '2.5rem' }}>
            <thead>
              <tr><th>Title</th><th>Views</th></tr>
            </thead>
            <tbody>
              {stats.mostViewed.map((p) => (
                <tr key={p.id}>
                  <td><Link href={`/admin/posts/${p.id}/edit`}>{p.title}</Link></td>
                  <td>{p.viewsCount}</td>
                </tr>
              ))}
              {stats.mostViewed.length === 0 && (
                <tr><td colSpan={2} className={styles.emptyState}>No views yet.</td></tr>
              )}
            </tbody>
          </table>

          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>Recent activity</h2>
          <table className={styles.table}>
            <thead>
              <tr><th>Title</th><th>Status</th><th>Last updated</th></tr>
            </thead>
            <tbody>
              {stats.recentPosts.map((p) => (
                <tr key={p.id}>
                  <td><Link href={`/admin/posts/${p.id}/edit`}>{p.title}</Link></td>
                  <td><span className={`${styles.badge} ${p.status === 'published' ? styles.badgePublished : p.status === 'scheduled' ? styles.badgeScheduled : styles.badgeDraft}`}>{p.status}</span></td>
                  <td>{formatShortDate(p.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </AdminShell>
  );
}
