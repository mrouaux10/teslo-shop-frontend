import { Link } from 'react-router';

import type { Product } from '../api/schemas';
import styles from './ProductCard.module.css';
import { ProductImage } from './ProductImage';
import { formatPrice, GENDER_LABELS } from './format';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className={styles.card}>
      {/* The title, gender and price inside the link are its name for screen readers. */}
      <Link to={`/products/${product.slug}`} className={styles.link}>
        <div className={styles.media}>
          <ProductImage image={product.images[0]} className={styles.image} loading="lazy" />
          {product.stock === 0 && <span className={styles.badge}>Sold out</span>}
        </div>
        <div className={styles.body}>
          <h2 className={styles.title}>{product.title}</h2>
          <p className={styles.gender}>{GENDER_LABELS[product.gender]}</p>
          <p className={styles.price}>{formatPrice(product.price)}</p>
        </div>
      </Link>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={`${styles.media} ${styles.shimmer}`} />
      <div className={styles.body}>
        <span className={`${styles.line} ${styles.shimmer}`} />
        <span className={`${styles.line} ${styles.short} ${styles.shimmer}`} />
      </div>
    </div>
  );
}
