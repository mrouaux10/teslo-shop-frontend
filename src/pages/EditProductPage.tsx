import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';

import { PageLoader, PageMessage } from '../components/PageState';
import { ButtonLink } from '../components/ui/Button';
import { useDocumentTitle } from '../lib/use-document-title';
import { ProductForm } from '../products/ProductForm';
import { productQuery } from '../products/queries';

export function EditProductPage() {
  const slug = useParams().slug ?? '';
  const query = useQuery(productQuery(slug));
  const product = query.data;
  useDocumentTitle(product ? `Edit ${product.title}` : null);

  if (product) {
    return (
      <div className="product-form-page">
        <header className="product-form-page__header">
          <h1 className="product-form-page__title">Edit product</h1>
        </header>
        <ProductForm key={product.id} product={product} />
      </div>
    );
  }

  if (query.isError) {
    return (
      <PageMessage
        title="We couldn't load this product"
        actions={<ButtonLink to="/">Back to the catalog</ButtonLink>}
      >
        {query.error.message}
      </PageMessage>
    );
  }

  return <PageLoader label="Loading product…" />;
}
