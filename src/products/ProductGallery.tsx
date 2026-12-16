import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { ProductImage } from './ProductImage';

const SWIPE_MIN_PX = 40;

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProductGallery({ title, images }: { title: string; images: string[] }) {
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const count = images.length;

  if (count <= 1) {
    return (
      <div className="gallery">
        <div className="gallery__stage">
          <ProductImage image={images[0]} alt={title} className="gallery__image" />
        </div>
      </div>
    );
  }

  // Si la lista cambió y tiene menos imágenes, se queda en la última
  const current = Math.min(index, count - 1);
  // Da la vuelta: después de la última viene la primera
  const show = (next: number) => setIndex((next + count) % count);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  }

  // En el celular, deslizar el dedo de costado cambia de imagen
  function handlePointerDown(event: PointerEvent) {
    if (event.pointerType !== 'mouse') swipeStart.current = event.clientX;
  }

  function handlePointerUp(event: PointerEvent) {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) >= SWIPE_MIN_PX) show(distance < 0 ? current + 1 : current - 1);
  }

  return (
    <section className="gallery" aria-roledescription="carousel" aria-label="Product images">
      <div
        className="gallery__stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        <ProductImage
          image={images[current]}
          alt={`${title}, image ${current + 1} of ${count}`}
          className="gallery__image"
        />
        <button
          type="button"
          className="gallery__nav gallery__nav--prev"
          aria-label="Previous image"
          onClick={() => show(current - 1)}
          onKeyDown={handleKeyDown}
        >
          <Chevron direction="left" />
        </button>
        <button
          type="button"
          className="gallery__nav gallery__nav--next"
          aria-label="Next image"
          onClick={() => show(current + 1)}
          onKeyDown={handleKeyDown}
        >
          <Chevron direction="right" />
        </button>
        <p className="gallery__count" aria-hidden="true">
          {current + 1} / {count}
        </p>
      </div>

      {/* Lo que se lee cuando cambia la imagen */}
      <p className="visually-hidden" aria-live="polite">
        Image {current + 1} of {count}
      </p>

      <ul className="gallery__thumbs">
        {images.map((image, i) => (
          <li key={`${i}-${image}`}>
            <button
              type="button"
              className="gallery__thumb"
              aria-label={`Show image ${i + 1}`}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => setIndex(i)}
              onKeyDown={handleKeyDown}
            >
              <ProductImage image={image} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
