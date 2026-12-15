import { API_URL } from '../../api/config';
import styles from './Footer.module.css';

const LINKS = [
  { href: 'https://github.com/mrouaux10/teslo-shop-frontend', label: 'Frontend code' },
  { href: 'https://github.com/mrouaux10/teslo-shop-backend', label: 'API code' },
  // Swagger is served at the API's root.
  { href: API_URL, label: 'API docs' },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>Teslo Shop is a portfolio project by Matías Rouaux.</p>
        <ul className={styles.links}>
          {LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
