import { useState } from 'react';

import { productImageUrl } from '../api/files';

interface ProductImageProps {
  // Nombre de archivo que sirve la API, o una URL completa
  image?: string;
  alt?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

// Las imágenes subidas viven en el disco de la API, y el plan gratis de Render lo borra
// en cada reinicio. Que falte una es normal, así que se muestra un reemplazo.
export function ProductImage({ image, alt = '', className, loading }: ProductImageProps) {
  const [failed, setFailed] = useState<string | null>(null);

  if (!image || failed === image) {
    return (
      <div
        className={`image-fallback ${className ?? ''}`}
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
        <span>Image not available</span>
      </div>
    );
  }

  return (
    <img
      src={productImageUrl(image)}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => setFailed(image)}
    />
  );
}
