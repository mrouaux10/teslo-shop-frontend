import { Link } from 'react-router';

import { GENDERS, type Gender } from '../api/schemas';
import { catalogHref } from './catalog-url';
import { GENDER_LABELS } from './format';
import styles from './GenderFilter.module.css';

const OPTIONS: Array<{ value: Gender | null; label: string }> = [
  { value: null, label: 'All' },
  ...GENDERS.map((gender) => ({ value: gender, label: GENDER_LABELS[gender] })),
];

/** Links, not buttons: each filter is an address that can be opened, shared or bookmarked. */
export function GenderFilter({ active }: { active: Gender | null }) {
  return (
    <nav aria-label="Filter by gender">
      <ul className={styles.list}>
        {OPTIONS.map((option) => (
          <li key={option.label}>
            <Link
              to={catalogHref({ gender: option.value, page: 1 })}
              className={styles.chip}
              aria-current={option.value === active ? 'page' : undefined}
            >
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
