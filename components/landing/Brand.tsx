import Link from 'next/link';
import styles from './Brand.module.css';

/** Wordmark with three woven strips sewn side by side. */
export default function Brand() {
  return <Link className={styles.brand} href="/">
    <svg viewBox="0 0 27 27" width="27" height="27" aria-hidden="true"><path fill="#a3153f" d="M0 0h9v27H0z" /><path fill="#f5b82e" d="M9 0h9v27H9z" /><path fill="#0c5b46" d="M18 0h9v27h-9z" /><path fill="#fff" d="M0 5h9v3H0zM9 16h9v3H9zM18 9h9v3h-9z" /></svg>
    invitely
  </Link>;
}
