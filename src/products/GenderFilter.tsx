import { Link } from 'react-router';

import { GENDERS, type Gender } from '../api/schemas';
import { catalogHref } from './catalog-url';
import { GENDER_LABELS } from './format';

const OPTIONS = [
  { value: null, label: 'All' },
  ...GENDERS.map((gender) => ({ value: gender, label: GENDER_LABELS[gender] })),
];

// Links y no botones: cada filtro es una dirección que se puede compartir o guardar
export function GenderFilter({ active }: { active: Gender | null }) {
  return (
    <nav aria-label="Filter by gender">
      <ul className="gender-filter">
        {OPTIONS.map((option) => (
          <li key={option.label}>
            <Link
              to={catalogHref({ gender: option.value, page: 1 })}
              className="chip"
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
