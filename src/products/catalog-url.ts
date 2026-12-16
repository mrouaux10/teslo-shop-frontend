import { genderSchema, type Gender } from '../api/schemas';

// El filtro y la página del catálogo viven en la URL: el link se puede compartir,
// el botón de atrás funciona y no hay otro estado que mantener sincronizado.
export function readCatalogParams(params: URLSearchParams) {
  const gender = genderSchema.safeParse(params.get('gender')).data ?? null;
  const page = Number(params.get('page'));
  return { gender, page: Number.isInteger(page) && page > 1 ? page : 1 };
}

export function catalogHref({ gender, page }: { gender: Gender | null; page: number }) {
  const params = new URLSearchParams();
  if (gender) params.set('gender', gender);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/?${query}` : '/';
}

// Los números de página que se muestran: la primera, la última y las vecinas de la actual.
// 'gap' va en lugar de las que se esconden.
export function pageItems(page: number, pageCount: number) {
  const items: Array<number | 'gap'> = [];
  for (let n = 1; n <= pageCount; n++) {
    const nearCurrent = Math.abs(n - page) <= 1;
    if (n === 1 || n === pageCount || nearCurrent) items.push(n);
    else if (items.at(-1) !== 'gap') items.push('gap');
  }
  return items;
}
