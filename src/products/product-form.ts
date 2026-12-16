import { z } from 'zod';

import type { ProductInput } from '../api/products';
import { GENDERS, type Product } from '../api/schemas';

// Los campos del formulario. Los números quedan como texto hasta validar.
export interface ProductFormValues {
  title: string;
  slug: string;
  price: string;
  stock: string;
  gender: string;
  sizes: string[];
  // Separadas por coma
  tags: string;
  description: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

const FIELDS = ['title', 'slug', 'price', 'stock', 'gender', 'sizes', 'tags', 'description'];

// Las mismas reglas que la API (CreateProductDto), con mensajes para el usuario
export const productFormSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title.'),
  slug: z.string().trim(),
  price: z
    .string()
    .trim()
    .min(1, 'Enter a price.')
    .transform(Number)
    .pipe(z.number({ error: 'Enter a number.' }).positive('The price must be more than 0.')),
  // La API no acepta stock 0
  stock: z
    .string()
    .trim()
    .min(1, 'Enter the stock.')
    .transform(Number)
    .pipe(
      z
        .number({ error: 'Enter a number.' })
        .int('Use a whole number.')
        .positive('The stock must be at least 1.'),
    ),
  gender: z.enum(GENDERS, { error: 'Choose a gender.' }),
  sizes: z.array(z.string()).min(1, 'Choose at least one size.'),
  tags: z.string(),
  description: z.string().trim(),
});

// Así arma la API el slug cuando no se lo mandan: "Men's Tee" queda "mens_tee"
export function slugFromTitle(title: string) {
  return title.trim().toLowerCase().replaceAll(' ', '_').replaceAll("'", '');
}

export function toProductInput(
  values: z.infer<typeof productFormSchema>,
  images: string[],
): ProductInput {
  const tags = values.tags
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
  return {
    title: values.title,
    // Vacío, se arma con el título igual que lo haría la API
    slug: values.slug || slugFromTitle(values.title),
    price: values.price,
    stock: values.stock,
    description: values.description,
    gender: values.gender,
    sizes: values.sizes,
    tags: [...new Set(tags)],
    images,
  };
}

// Para editar: solo los campos que cambiaron respecto del producto guardado
export function changedFields(product: Product, input: ProductInput) {
  const saved: ProductInput = {
    title: product.title,
    slug: product.slug,
    price: product.price,
    stock: product.stock,
    description: product.description ?? '',
    gender: product.gender,
    sizes: product.sizes,
    tags: product.tags,
    images: product.images,
  };
  // JSON.stringify permite comparar también las listas (talles, etiquetas, imágenes)
  const changes = Object.entries(input).filter(
    ([key, value]) => JSON.stringify(value) !== JSON.stringify(saved[key as keyof ProductInput]),
  );
  return Object.fromEntries(changes) as Partial<ProductInput>;
}

// Los errores de validación de la API empiezan con el nombre del campo
// ("price must be a positive number") y un título repetido llega como
// "Key (title)=(...) already exists."
export function fieldErrorsFromApi(details: string[]) {
  const errors: ProductFormErrors = {};
  for (const detail of details) {
    const duplicated = /^Key \((title|slug)\)=/.exec(detail)?.[1];
    if (duplicated === 'title' || duplicated === 'slug') {
      errors[duplicated] = `Another product already uses this ${duplicated}.`;
      continue;
    }
    const field = detail.split(' ')[0] ?? '';
    if (FIELDS.includes(field)) {
      errors[field as keyof ProductFormValues] = `${detail[0]?.toUpperCase()}${detail.slice(1)}.`;
    }
  }
  return errors;
}
