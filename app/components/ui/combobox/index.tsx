import { useId, useMemo, useState, type FocusEvent, type KeyboardEvent } from "react";

import { Chip } from "../chip";
import * as styles from "./combobox.css";

export type ComboboxOption = {
  description?: string;
  label: string;
  value: string;
};

type ComboboxProps = {
  allowCustomValue?: boolean;
  createLabel?: (value: string) => string;
  disabled?: boolean;
  emptyLabel?: string;
  inputLabel: string;
  multiple?: boolean;
  onChange: (value: string | string[]) => void;
  options: ComboboxOption[];
  placeholder?: string;
  removeLabel?: (option: ComboboxOption) => string;
  value: string | string[];
};

export function Combobox({
  allowCustomValue = false,
  createLabel = (value) => `Add "${value}"`,
  disabled = false,
  emptyLabel = "No options found",
  inputLabel,
  multiple = false,
  onChange,
  options,
  placeholder,
  removeLabel = (option) => `Remove ${option.label}`,
  value,
}: ComboboxProps) {
  const listId = useId();
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const selectedValues = useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value],
  );
  const selectedOptions = selectedValues.map(
    (selectedValue) =>
      options.find((option) => option.value === selectedValue) ?? {
        label: selectedValue,
        value: selectedValue,
      },
  );
  const query = input.trim().toLowerCase();
  const filteredOptions = useMemo(
    () =>
      options.filter(
        (option) =>
          !selectedValues.includes(option.value) &&
          (!query ||
            option.label.toLowerCase().includes(query) ||
            option.description?.toLowerCase().includes(query)),
      ),
    [options, query, selectedValues],
  );
  const customValue = input.trim();
  const canCreate =
    allowCustomValue &&
    customValue.length > 0 &&
    !selectedValues.includes(customValue) &&
    !options.some(
      (option) => option.value.toLowerCase() === query || option.label.toLowerCase() === query,
    );
  const visibleOptions: ComboboxOption[] = canCreate
    ? [...filteredOptions, { label: createLabel(customValue), value: customValue }]
    : filteredOptions;

  function select(option: ComboboxOption) {
    const nextValue = multiple ? [...selectedValues, option.value] : option.value;
    onChange(nextValue);
    setInput("");
    setOpen(false);
    setHighlightedIndex(0);
  }

  function remove(option: ComboboxOption) {
    const nextValues = selectedValues.filter((item) => item !== option.value);
    onChange(multiple ? nextValues : "");
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setHighlightedIndex((current) =>
        visibleOptions.length ? Math.min(current + 1, visibleOptions.length - 1) : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter" && open && visibleOptions.length) {
      event.preventDefault();
      select(visibleOptions[highlightedIndex] ?? visibleOptions[0]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className={styles.root} onBlur={handleBlur}>
      {selectedOptions.length > 0 && (
        <div className={styles.chips}>
          {selectedOptions.map((option) => (
            <Chip
              key={option.value}
              onRemove={disabled ? undefined : () => remove(option)}
              removeLabel={removeLabel(option)}
            >
              {option.label}
            </Chip>
          ))}
        </div>
      )}
      <div className={styles.controlWrap}>
        <input
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={open}
          aria-label={inputLabel}
          className={styles.input}
          disabled={disabled}
          onChange={(event) => {
            setInput(event.target.value);
            setOpen(true);
            setHighlightedIndex(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          value={input}
        />
        {open && !disabled ? (
          <ul className={styles.list} id={listId} role="listbox">
            {visibleOptions.map((option, index) => {
              const isCustom = canCreate && index === visibleOptions.length - 1;

              return (
                <li
                  aria-selected={false}
                  key={`${option.value}-${isCustom ? "custom" : "option"}`}
                  role="option"
                >
                  <button
                    className={[styles.option, isCustom ? styles.create : ""]
                      .filter(Boolean)
                      .join(" ")}
                    data-highlighted={index === highlightedIndex}
                    onClick={() => select(option)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    type="button"
                  >
                    {option.label}
                    {option.description ? (
                      <span className={styles.optionDescription}>{option.description}</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
            {visibleOptions.length === 0 && <li className={styles.empty}>{emptyLabel}</li>}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
