import { PageMessage } from '../components/PageState';
import { ButtonLink } from '../components/ui/Button';
import { useDocumentTitle } from '../lib/use-document-title';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <PageMessage
      title="Page not found"
      actions={<ButtonLink to="/">Back to the catalog</ButtonLink>}
    >
      The address may be mistyped, or the page no longer exists.
    </PageMessage>
  );
}
