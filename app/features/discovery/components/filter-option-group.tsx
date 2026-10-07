import { Button } from "~/components/ui/button";

import * as styles from "./filter-option-group.css";

type FilterOptionGroupProps<T extends string> = {
  label: string;
  options: readonly T[];
  selected: T;
  onChange: (value: T) => void;
  getLabel: (value: T) => string;
};

export function FilterOptionGroup<T extends string>({
  label,
  options,
  selected,
  onChange,
  getLabel,
}: FilterOptionGroupProps<T>) {
  return (
    <div aria-label={label} className={styles.filterOptionGrid} role="group">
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
  );
}
