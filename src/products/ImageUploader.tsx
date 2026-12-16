import { useId, type ChangeEvent } from 'react';

import { ACCEPTED_IMAGE_TYPES } from '../api/files';
import { Spinner } from '../components/ui/Spinner';
import { ProductImage } from './ProductImage';
import type { ImageUploads } from './use-image-uploads';

export function ImageUploader({ uploads }: { uploads: ImageUploads }) {
  const hintId = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    uploads.add(Array.from(event.target.files ?? []));
    // Así se puede volver a elegir el mismo archivo
    event.target.value = '';
  }

  return (
    <fieldset className="uploader" aria-describedby={hintId}>
      <legend className="field__label">
        Images <span className="field__optional">(optional)</span>
      </legend>
      <p id={hintId} className="field__hint">
        JPG, PNG or GIF, up to 2 MB each. The first one is the cover.
      </p>

      <ul className="uploader__list">
        {uploads.items.map((item, index) => (
          <li key={item.id} className="uploader__item">
            {item.preview ? (
              <img src={item.preview} alt="" className="uploader__image" />
            ) : (
              <ProductImage image={item.name} className="uploader__image" />
            )}
            {item.status === 'uploading' && (
              <span className="uploader__overlay">
                <Spinner />
              </span>
            )}
            {item.status === 'error' && (
              <p className="uploader__error" role="alert">
                {item.error}
              </p>
            )}
            <button
              type="button"
              className="uploader__remove"
              aria-label={`Remove image ${index + 1}`}
              onClick={() => uploads.remove(item.id)}
            >
              ×
            </button>
          </li>
        ))}
        <li>
          <label className="uploader__add">
            <input
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(',')}
              multiple
              className="visually-hidden"
              onChange={handleChange}
            />
            <span aria-hidden="true">+</span>
            Add images
          </label>
        </li>
      </ul>
    </fieldset>
  );
}
