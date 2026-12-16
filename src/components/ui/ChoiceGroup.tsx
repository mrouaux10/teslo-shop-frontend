import { useId } from 'react';

interface ChoiceGroupProps {
  legend: string;
  // radio: se elige una; checkbox: varias
  type: 'radio' | 'checkbox';
  name: string;
  options: Array<{ value: string; label: string }>;
  selected: string[];
  onChange: (selected: string[]) => void;
  error?: string;
}

export function ChoiceGroup({
  legend,
  type,
  name,
  options,
  selected,
  onChange,
  error,
}: ChoiceGroupProps) {
  const errorId = useId();

  function toggle(value: string, checked: boolean) {
    if (type === 'radio') return onChange([value]);
    const next = checked ? [...selected, value] : selected.filter((item) => item !== value);
    // Lo elegido queda en el orden de las opciones, no en el orden en que se marcó
    onChange(options.map((option) => option.value).filter((option) => next.includes(option)));
  }

  return (
    <fieldset className="choice-group" aria-describedby={error ? errorId : undefined}>
      <legend className="field__label">{legend}</legend>
      <div className="choice-group__options">
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input
              type={type}
              name={name}
              value={option.value}
              checked={selected.includes(option.value)}
              onChange={(event) => toggle(option.value, event.target.checked)}
              aria-invalid={error ? true : undefined}
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
