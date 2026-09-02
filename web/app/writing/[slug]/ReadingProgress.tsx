'use client';

import { useEffect, useState } from 'react';

// A slim progress bar fixed to the top edge - the only chrome allowed to
// surround the article per the spec ("do not surround the article with
// unnecessary UI").
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 3, zIndex: 50, background: 'transparent' }}>
      <div
        style={{
          height: '100%',
          width: `${progress * 100}%`,
          background: 'var(--moss)',
          transition: 'width 80ms linear',
        }}
      />
    </div>
  );
}
