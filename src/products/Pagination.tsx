import { Link } from 'react-router';

import { pageItems } from './catalog-url';

interface PaginationProps {
  page: number;
  // null si la API no mandó el total: ahí solo se sabe si hay anterior y siguiente
  pageCount: number | null;
  hasNext: boolean;
  hrefFor: (page: number) => string;
}

export function Pagination({ page, pageCount, hasNext, hrefFor }: PaginationProps) {
  if (page === 1 && !hasNext) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? (
        <Link to={hrefFor(page - 1)} className="pagination__step" rel="prev">
          ← Previous
        </Link>
      ) : (
        <span className="pagination__step pagination__step--disabled" aria-disabled="true">
          ← Previous
        </span>
      )}

      {pageCount !== null ? (
        <>
          <ol className="pagination__pages">
            {pageItems(page, pageCount).map((item, index) =>
              item === 'gap' ? (
                <li key={`gap-${index}`} className="pagination__gap" aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={item}>
                  <Link
                    to={hrefFor(item)}
                    className="pagination__page"
                    aria-current={item === page ? 'page' : undefined}
                    aria-label={`Page ${item}`}
                  >
                    {item}
                  </Link>
                </li>
              ),
            )}
          </ol>
          <span className="pagination__current pagination__current--compact">
            Page {page} of {pageCount}
          </span>
        </>
      ) : (
        <span className="pagination__current">Page {page}</span>
      )}

      {hasNext ? (
        <Link to={hrefFor(page + 1)} className="pagination__step" rel="next">
          Next →
        </Link>
      ) : (
        <span className="pagination__step pagination__step--disabled" aria-disabled="true">
          Next →
        </span>
      )}
    </nav>
  );
}
