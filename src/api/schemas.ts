import { z } from 'zod';

/** The same values the API validates with `@IsIn`. */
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
  /** File names for images the API stores, or absolute URLs. */
  images: z.array(z.string()),
});
export type Product = z.infer<typeof productSchema>;

export const productListSchema = z.array(productSchema);

/**
 * What POST /products answers. It echoes the input, so fields the request left out
 * (description, stock, tags...) are missing: only what identifies the new product is read.
 */
export const createdProductSchema = z.object({ id: z.string(), slug: z.string() });

/** POST /auth/login: no name and no roles, so the app asks /auth/check-status right after. */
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

/** GET /auth/check-status: the user plus a new 2-hour token. */
export const checkStatusSchema = sessionUserSchema.extend({ token: z.string() });

export const uploadResponseSchema = z.object({ secureUrl: z.string() });
