import { Button } from "~/components/ui/button";

import * as styles from "./filter-option-group.css";

type FilterOptionGroupProps<T extends string> = {
  id: string;
  title: string;
  options: readonly T[];
  selected: T;
  onChange: (value: T) => void;
  getLabel: (value: T) => string;
};

export function FilterOptionGroup<T extends string>({
  id,
  title,
  options,
  selected,
  onChange,
  getLabel,
}: FilterOptionGroupProps<T>) {
  return (
    <section className={styles.filterSection} id={id}>
      <h3>{title}</h3>
      <div className={styles.filterOptionGrid}>
        {options.map((value) => {
          const active = selected === value;

          return (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={active ? "primary" : "secondary"}
              aria-pressed={active}
              onClick={() => onChange(value)}
            >
              {getLabel(value)}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
