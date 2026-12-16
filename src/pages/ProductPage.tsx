import { Link, useParams } from 'react-router';

import { ApiError } from '../api/errors';
import type { Product } from '../api/schemas';
import { canEditProduct, useSession } from '../auth/session';
import { PageLoader, PageMessage } from '../components/PageState';
import { Button, ButtonLink } from '../components/ui/Button';
import { useDocumentTitle } from '../lib/use-document-title';
import { catalogHref } from '../products/catalog-url';
import { DeleteProductButton } from '../products/DeleteProductButton';
import { formatPrice, GENDER_LABELS } from '../products/format';
import { ProductGallery } from '../products/ProductGallery';
import { useProduct } from '../products/queries';

const LOW_STOCK = 5;

function StockStatus({ stock }: { stock: number }) {
  if (stock === 0) return <p className="stock stock--out">Sold out</p>;
  if (stock <= LOW_STOCK) return <p className="stock stock--low">Only {stock} left</p>;
  return <p className="stock stock--in">In stock</p>;
}

function ProductDetail({ product, canEdit }: { product: Product; canEdit: boolean }) {
  return (
    <div className="product">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          <li>
            <Link to="/">All products</Link>
          </li>
          <li>
            <Link to={catalogHref({ gender: product.gender, page: 1 })}>
              {GENDER_LABELS[product.gender]}
            </Link>
          </li>
          <li aria-current="page">{product.title}</li>
        </ol>
      </nav>

      <div className="product__layout">
        <ProductGallery key={product.id} title={product.title} images={product.images} />

        <div className="product__info">
          <div className="product__heading">
            <p className="product__gender">{GENDER_LABELS[product.gender]}</p>
            <h1 className="product__title">{product.title}</h1>
            <p className="product__price">{formatPrice(product.price)}</p>
            <StockStatus stock={product.stock} />
          </div>

          {product.sizes.length > 0 && (
            <section className="product__section">
              <h2 className="product__section-title">Sizes</h2>
              <ul className="sizes">
                {product.sizes.map((size) => (
                  <li key={size} className="sizes__item">
                    {size}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {product.description && (
            <section className="product__section">
              <h2 className="product__section-title">Description</h2>
              <p className="product__description">{product.description}</p>
            </section>
          )}

          {product.tags.length > 0 && (
            <section className="product__section">
              <h2 className="product__section-title">Tags</h2>
              <ul className="tags">
                {product.tags.map((tag) => (
                  <li key={tag} className="tags__item">
                    {tag}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {canEdit && (
            <div className="product__actions">
              <ButtonLink to={`/products/${product.slug}/edit`} variant="secondary">
                Edit
              </ButtonLink>
              <DeleteProductButton product={product} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductPage() {
  const slug = useParams().slug ?? '';
  const query = useProduct(slug);
  const { user } = useSession();
  useDocumentTitle(query.data?.title ?? null);

  if (query.isPending) return <PageLoader label="Loading product…" />;

  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 404) {
      return (
        <PageMessage
          title="Product not found"
          actions={<ButtonLink to="/">Back to the catalog</ButtonLink>}
        >
          It may have been deleted, or the address is mistyped.
        </PageMessage>
      );
    }
    return (
      <PageMessage
        title="We couldn't load this product"
        actions={<Button onClick={() => void query.refetch()}>Try again</Button>}
      >
        {query.error.message}
      </PageMessage>
    );
  }

  return <ProductDetail product={query.data} canEdit={canEditProduct(user, query.data)} />;
}
