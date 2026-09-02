import Link from 'next/link';
import { CONTENT_TYPE_PLURAL, type ContentType } from '@/lib/types';
import styles from './TypeShelf.module.css';

const TYPES: ContentType[] = ['story', 'poetry', 'thought', 'essay', 'quote'];

export default function TypeShelf() {
  return (
    <div className={styles.row}>
      {TYPES.map((type) => (
        <Link key={type} href={`/writing?type=${type}`} className={`sans ${styles.tab}`}>
          {CONTENT_TYPE_PLURAL[type]}
        </Link>
      ))}
    </div>
  );
}
