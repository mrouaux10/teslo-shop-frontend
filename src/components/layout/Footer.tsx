import { API_URL } from '../../api/config';

const LINKS = [
  { href: 'https://github.com/mrouaux10/teslo-shop-frontend', label: 'Frontend code' },
  { href: 'https://github.com/mrouaux10/teslo-shop-backend', label: 'API code' },
  // Swagger está en la raíz de la API
  { href: API_URL, label: 'API docs' },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p>Teslo Shop is a portfolio project by Matías Rouaux.</p>
        <ul className="footer__links">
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
