import Link from 'next/link';
import styles from './SiteHeader.module.css';
import SearchBox from './SearchBox';

export default function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.wordmark}>
          Krishna Upadhyay
        </Link>
        <nav className={`sans ${styles.nav}`}>
          <Link href="/writing">Writing</Link>
          <Link href="/series">Series</Link>
          <Link href="/about">About</Link>
        </nav>
        <SearchBox />
      </div>
    </header>
  );
}
