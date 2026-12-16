import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';

import { PAGE_SIZE } from '../api/products';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { useDocumentTitle } from '../lib/use-document-title';
import { catalogHref, readCatalogParams } from '../products/catalog-url';
import { GENDER_LABELS, plural } from '../products/format';
import { GenderFilter } from '../products/GenderFilter';
import { Pagination } from '../products/Pagination';
import { ProductCard, ProductCardSkeleton } from '../products/ProductCard';
import { productListQuery } from '../products/queries';

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const { gender, page } = readCatalogParams(searchParams);
  const queryClient = useQueryClient();
  const query = useQuery(productListQuery({ gender, page }));
  const headingRef = useRef<HTMLHeadingElement>(null);
  useDocumentTitle(gender ? GENDER_LABELS[gender] : null);

  const data = query.data;
  const total = data?.total ?? null;
  const pageCount = total === null ? null : Math.max(1, Math.ceil(total / PAGE_SIZE));
  // Sin el total, una página llena es la única pista de que hay otra después
  const hasNext = data
    ? pageCount === null
      ? data.products.length === PAGE_SIZE
      : page < pageCount
    : false;
  const showingPrevious = query.isPlaceholderData;

  // La página siguiente suele ser el próximo click: se pide antes
  useEffect(() => {
    if (hasNext && !showingPrevious) {
      void queryClient.prefetchQuery(productListQuery({ gender, page: page + 1 }));
    }
  }, [queryClient, gender, page, hasNext, showingPrevious]);

  // Al cambiar de página se vuelve arriba, con el foco en el título
  const lastPage = useRef(page);
  useEffect(() => {
    if (lastPage.current === page) return;
    lastPage.current = page;
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [page]);

  let content: ReactNode;
  if (query.isPending) {
    content = (
      <>
        <p className="visually-hidden" role="status">
          Loading products…
        </p>
        <ul className="catalog__grid" aria-hidden="true">
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <li key={index}>
              <ProductCardSkeleton />
            </li>
          ))}
        </ul>
      </>
    );
  } else if (query.isError) {
    content = (
      <Alert
        title="We couldn't load the products."
        action={
          <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
            Try again
          </Button>
        }
      >
        {query.error.message}
      </Alert>
    );
  } else if (query.data.products.length === 0) {
    content = (
      <div className="catalog__empty">
        {page > 1 ? (
          <>
            <p>This page is empty.</p>
            <Link to={catalogHref({ gender, page: 1 })}>Go to the first page</Link>
          </>
        ) : (
          <p>No products here yet.</p>
        )}
      </div>
    );
  } else {
    content = (
      <ul className="catalog__grid" aria-busy={showingPrevious}>
        {query.data.products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="catalog">
      <div className="catalog__intro">
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="catalog__heading">
            {gender ? GENDER_LABELS[gender] : 'All products'}
          </h1>
          <p className="catalog__summary" aria-live="polite">
            {total !== null && plural(total, 'product', 'products')}
            {pageCount !== null && pageCount > 1 && ` · Page ${page} of ${pageCount}`}
          </p>
        </div>
        <GenderFilter active={gender} />
      </div>

      {content}

      {data && (
        <Pagination
          page={page}
          pageCount={pageCount}
          hasNext={hasNext}
          hrefFor={(target) => catalogHref({ gender, page: target })}
        />
      )}
    </div>
  );
}
