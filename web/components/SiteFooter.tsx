import Link from 'next/link';
import styles from './SiteFooter.module.css';

export default function SiteFooter() {
  return (
    <footer className={`sans ${styles.footer}`}>
      <div className={`container ${styles.inner}`}>
        <span>© {new Date().getFullYear()} Krishna Upadhyay</span>
        <Link href="/admin">Admin</Link>
      </div>
    </footer>
  );
}
