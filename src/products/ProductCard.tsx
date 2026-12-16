import { Link } from 'react-router';

import type { Product } from '../api/schemas';
import { formatPrice, GENDER_LABELS } from './format';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      {/* El título, el género y el precio son el nombre del link para el lector de pantalla */}
      <Link to={`/products/${product.slug}`} className="product-card__link">
        <div className="product-card__media">
          <ProductImage image={product.images[0]} className="product-card__image" loading="lazy" />
          {product.stock === 0 && <span className="product-card__badge">Sold out</span>}
        </div>
        <div className="product-card__body">
          <h2 className="product-card__title">{product.title}</h2>
          <p className="product-card__gender">{GENDER_LABELS[product.gender]}</p>
          <p className="product-card__price">{formatPrice(product.price)}</p>
        </div>
      </Link>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card" aria-hidden="true">
      <div className="product-card__media skeleton" />
      <div className="product-card__body">
        <span className="product-card__line skeleton" />
        <span className="product-card__line product-card__line--short skeleton" />
      </div>
    </div>
  );
}
