import { z } from 'zod';

// Los mismos valores que valida la API con @IsIn
export const GENDERS = ['men', 'women', 'kid', 'unisex'] as const;
export const genderSchema = z.enum(GENDERS);
export type Gender = z.infer<typeof genderSchema>;

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] as const;

export const productSchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.number(),
  description: z.string().nullish(),
  slug: z.string(),
  stock: z.number().int(),
  sizes: z.array(z.string()),
  gender: genderSchema,
  tags: z.array(z.string()),
  // Nombres de archivo que guarda la API, o URLs completas
  images: z.array(z.string()),
  // Quién lo creó: puede editarlo. Opcional por si la API todavía no lo manda.
  userId: z.string().optional(),
});
export type Product = z.infer<typeof productSchema>;

export const productListSchema = z.array(productSchema);

// POST /products devuelve lo que se le mandó, así que faltan los campos que no se enviaron.
// Solo se lee lo que identifica al producto nuevo.
export const createdProductSchema = z.object({ id: z.string(), slug: z.string() });

// El login no trae nombre ni roles: por eso después se llama a check-status
export const loginResponseSchema = z.object({
  id: z.string(),
  email: z.string(),
  token: z.string(),
});

export const sessionUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  isActive: z.boolean(),
  roles: z.array(z.string()),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

// check-status: el usuario más un token nuevo de 2 horas
export const checkStatusSchema = sessionUserSchema.extend({ token: z.string() });

export const uploadResponseSchema = z.object({ secureUrl: z.string() });
