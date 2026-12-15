import { genderSchema, type Gender } from '../api/schemas';

/**
 * The catalog keeps its filter and page in the URL: a link can be shared, the back button
 * works, and there is no copy of that state to keep in sync.
 */
export function readCatalogParams(params: URLSearchParams): {
  gender: Gender | null;
  page: number;
} {
  const gender = genderSchema.safeParse(params.get('gender')).data ?? null;
  const page = Number(params.get('page'));
  return { gender, page: Number.isInteger(page) && page > 1 ? page : 1 };
}

export function catalogHref({ gender, page }: { gender: Gender | null; page: number }): string {
  const params = new URLSearchParams();
  if (gender) params.set('gender', gender);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/?${query}` : '/';
}

/**
 * The page numbers to show: always the first and the last, and the ones around the
 * current page. `'gap'` stands for the hidden ones.
 */
export function pageItems(page: number, pageCount: number): Array<number | 'gap'> {
  const items: Array<number | 'gap'> = [];
  for (let n = 1; n <= pageCount; n++) {
    const nearCurrent = Math.abs(n - page) <= 1;
    if (n === 1 || n === pageCount || nearCurrent) items.push(n);
    else if (items.at(-1) !== 'gap') items.push('gap');
  }
  return items;
}
