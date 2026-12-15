import { Link } from 'react-router';

import { cx } from '../lib/cx';
import { pageItems } from './catalog-url';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  /** Null when the API did not send a total: then only previous and next are known. */
  pageCount: number | null;
  hasNext: boolean;
  hrefFor: (page: number) => string;
}

export function Pagination({ page, pageCount, hasNext, hrefFor }: PaginationProps) {
  if (page === 1 && !hasNext) return null;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      {page > 1 ? (
        <Link to={hrefFor(page - 1)} className={styles.step} rel="prev">
          ← Previous
        </Link>
      ) : (
        <span className={cx(styles.step, styles.disabled)} aria-disabled="true">
          ← Previous
        </span>
      )}

      {pageCount !== null ? (
        <>
          <ol className={styles.pages}>
            {pageItems(page, pageCount).map((item, index) =>
              item === 'gap' ? (
                <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={item}>
                  <Link
                    to={hrefFor(item)}
                    className={styles.page}
                    aria-current={item === page ? 'page' : undefined}
                    aria-label={`Page ${item}`}
                  >
                    {item}
                  </Link>
                </li>
              ),
            )}
          </ol>
          {/* Phones get a short summary instead of the page numbers. */}
          <span className={cx(styles.current, styles.compact)}>
            Page {page} of {pageCount}
          </span>
        </>
      ) : (
        <span className={styles.current}>Page {page}</span>
      )}

      {hasNext ? (
        <Link to={hrefFor(page + 1)} className={styles.step} rel="next">
          Next →
        </Link>
      ) : (
        <span className={cx(styles.step, styles.disabled)} aria-disabled="true">
          Next →
        </span>
      )}
    </nav>
  );
}
