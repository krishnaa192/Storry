'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from './SearchBox.module.css';

export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState('');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/writing?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form onSubmit={onSubmit} className={`sans ${styles.form}`} role="search">
      <input
        type="text"
        placeholder="Search writing…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search writing"
      />
    </form>
  );
}
