import { useState, type ComponentProps } from 'react';

import { productImageUrl } from '../api/files';
import { cx } from '../lib/cx';
import styles from './ProductImage.module.css';

type ProductImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  /** A file name served by the API, or an absolute URL. */
  image: string | undefined;
};

/**
 * A product photo that degrades to a placeholder. Uploaded images live on the API's disk,
 * and Render's free plan wipes it on every restart, so a missing file is expected.
 */
export function ProductImage({ image, alt = '', className, ...rest }: ProductImageProps) {
  const [failed, setFailed] = useState<string | null>(null);

  if (!image || failed === image) {
    return (
      <div
        className={cx(styles.fallback, className)}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
      >
        <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true" focusable="false">
          <path
            d="M4 5h16v14H4zM4 15l4.5-4.5 4 4L15 12l5 5M15.5 8.5h.01"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className={styles.fallbackText}>Image not available</span>
      </div>
    );
  }

  return (
    <img
      src={productImageUrl(image)}
      alt={alt}
      className={className}
      decoding="async"
      onError={() => setFailed(image)}
      {...rest}
    />
  );
}
