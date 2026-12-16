import { useEffect, useRef, useState } from 'react';

import { ApiError } from '../api/errors';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, uploadProductImage } from '../api/files';

export interface UploadItem {
  id: string;
  // El nombre del archivo en la API, cuando ya subió
  name?: string;
  // La imagen local, para verla mientras sube
  preview?: string;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

export interface ImageUploads {
  items: UploadItem[];
  add: (files: File[]) => void;
  remove: (id: string) => void;
  // Lo que se guarda en el producto: solo las que subieron bien
  names: string[];
  uploading: boolean;
}

let nextId = 0;

function imageProblem(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Use a JPG, PNG or GIF image.';
  if (file.size > MAX_IMAGE_BYTES) return 'The image is larger than 2 MB.';
  return null;
}

// Cada imagen se sube apenas se elige, así al guardar el producto ya están todas
export function useImageUploads(initialNames: string[]): ImageUploads {
  const [items, setItems] = useState<UploadItem[]>(() =>
    initialNames.map((name) => ({ id: `saved-${nextId++}`, name, status: 'done' })),
  );
  const previews = useRef(new Set<string>());

  // Las URLs locales ocupan memoria hasta que se liberan
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function update(id: string, changes: Partial<UploadItem>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  function add(files: File[]) {
    for (const file of files) {
      const id = `new-${nextId++}`;
      const problem = imageProblem(file);
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      setItems((current) => [
        ...current,
        { id, preview, status: problem ? 'error' : 'uploading', error: problem ?? undefined },
      ]);
      if (problem) continue;

      uploadProductImage(file)
        .then((name) => update(id, { name, status: 'done' }))
        .catch((error: unknown) => {
          const message = error instanceof ApiError ? error.message : 'The upload failed.';
          update(id, { status: 'error', error: message });
        });
    }
  }

  function remove(id: string) {
    const preview = items.find((item) => item.id === id)?.preview;
    if (preview) {
      URL.revokeObjectURL(preview);
      previews.current.delete(preview);
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return {
    items,
    add,
    remove,
    names: items.flatMap((item) => (item.status === 'done' && item.name ? [item.name] : [])),
    uploading: items.some((item) => item.status === 'uploading'),
  };
}
