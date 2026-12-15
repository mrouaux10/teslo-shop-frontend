import { useDocumentTitle } from '../lib/use-document-title';

export function CatalogPage() {
  useDocumentTitle(null);
  return <h1>Catalog</h1>;
}
