import { useDocumentTitle } from '../lib/use-document-title';
import { ProductForm } from '../products/ProductForm';

export function NewProductPage() {
  useDocumentTitle('New product');
  return (
    <div className="product-form-page">
      <header className="product-form-page__header">
        <h1 className="product-form-page__title">New product</h1>
        <p className="product-form-page__lead">
          It shows up in the catalog right away, for everyone who visits the store.
        </p>
      </header>
      <ProductForm />
    </div>
  );
}
