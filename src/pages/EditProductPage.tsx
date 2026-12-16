import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';

import { canEditProduct, useSession } from '../auth/session';
import { PageLoader, PageMessage } from '../components/PageState';
import { ButtonLink } from '../components/ui/Button';
import { useDocumentTitle } from '../lib/use-document-title';
import { ProductForm } from '../products/ProductForm';
import { productQuery } from '../products/queries';

export function EditProductPage() {
  const slug = useParams().slug ?? '';
  const query = useQuery(productQuery(slug));
  const { user } = useSession();
  const product = query.data;
  useDocumentTitle(product ? `Edit ${product.title}` : null);

  // La ruta ya exige sesión; acá se ve si el producto es de este usuario
  if (product && !canEditProduct(user, product)) {
    return (
      <PageMessage
        title="You can't edit this product"
        actions={<ButtonLink to={`/products/${product.slug}`}>Back to the product</ButtonLink>}
      >
        Only the account that created it or an admin can edit it.
      </PageMessage>
    );
  }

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
