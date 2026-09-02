'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken, clearToken } from '@/lib/auth';
import { adminGetDashboard } from '@/lib/api';
import styles from './admin.module.css';

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/posts', label: 'Posts' },
  { href: '/admin/posts?status=draft', label: 'Drafts' },
  { href: '/admin/series', label: 'Series' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/tags', label: 'Tags' },
  { href: '/admin/media', label: 'Media' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/admin/login');
      return;
    }
    // Validate the token is still good by pinging a real admin endpoint.
    adminGetDashboard(token)
      .then(() => setChecked(true))
      .catch(() => {
        clearToken();
        router.replace('/admin/login');
      });
  }, [router]);

  if (!checked) {
    return <div className="container sans" style={{ padding: '4rem 0' }}>Checking session…</div>;
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <p className={styles.sidebarTitle}>Admin</p>
        <nav className={styles.sidebarNav}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.sidebarLink} ${pathname === item.href.split('?')[0] ? styles.sidebarLinkActive : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          className={styles.logout}
          onClick={() => {
            clearToken();
            router.push('/admin/login');
          }}
        >
          Sign out
        </button>
      </aside>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
