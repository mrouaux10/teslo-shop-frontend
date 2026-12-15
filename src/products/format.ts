import type { Gender } from '../api/schemas';

const priceFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  trailingZeroDisplay: 'stripIfInteger',
});

/** `$35`, `$35.50`. */
export const formatPrice = (price: number) => priceFormat.format(price);

export const GENDER_LABELS: Record<Gender, string> = {
  men: 'Men',
  women: 'Women',
  kid: 'Kids',
  unisex: 'Unisex',
};

export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;
