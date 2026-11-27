import * as RadixTabs from "@radix-ui/react-tabs";

import * as styles from "./tabs.css";

import type { ReactNode } from "react";

type TabItem = {
  id: string;
  label: ReactNode;
  content: ReactNode;
  /** Shows an accent dot after the label, e.g. when the tab holds an active filter. */
  indicator?: boolean;
};

export type TabsProps = {
  tabs: TabItem[];
  defaultValue?: string;
  /** Controls the active tab; pair with `onValueChange`. */
  value?: string;
  onValueChange?: (value: string) => void;
  label: string;
  className?: string;
  panelClassName?: string;
  keepMounted?: boolean;
  /** Rendered beside the tab list, e.g. a related link. */
  listEnd?: ReactNode;
  size?: "default" | "small";
  variant?: "segmented" | "underline";
};

function classNames(...names: Array<string | undefined>) {
  return names.filter(Boolean).join(" ");
}

export function Tabs({
  tabs,
  defaultValue,
  value,
  onValueChange,
  label,
  className,
  panelClassName,
  keepMounted = false,
  listEnd,
  size = "default",
  variant = "segmented",
}: TabsProps) {
  const initialTab = tabs.some((tab) => tab.id === defaultValue) ? defaultValue : tabs[0]?.id;
  const isSmall = size === "small";
  const isUnderline = variant === "underline";
  const list = (
    <RadixTabs.List
      aria-label={label}
      className={classNames(
        styles.list,
        isSmall ? styles.listSmall : undefined,
        isUnderline ? styles.listUnderline : undefined,
      )}
    >
      {tabs.map((tab) => (
        <RadixTabs.Trigger
          className={classNames(
            styles.trigger,
            isSmall ? styles.triggerSmall : undefined,
            isUnderline ? styles.triggerUnderline : undefined,
          )}
          key={tab.id}
          value={tab.id}
        >
          {tab.label}
          {tab.indicator ? <span aria-hidden="true" className={styles.indicator} /> : null}
        </RadixTabs.Trigger>
      ))}
    </RadixTabs.List>
  );

  return (
    <RadixTabs.Root
      className={classNames(styles.root, isUnderline ? styles.rootUnderline : undefined, className)}
      defaultValue={initialTab}
      onValueChange={onValueChange}
      value={value}
    >
      {listEnd ? (
        <div className={styles.listRow}>
          {list}
          {listEnd}
        </div>
      ) : (
        list
      )}
      {tabs.map((tab) => {
        return (
          <RadixTabs.Content
            className={classNames(styles.panel, panelClassName)}
            forceMount={keepMounted || undefined}
            key={tab.id}
            value={tab.id}
          >
            {tab.content}
          </RadixTabs.Content>
        );
      })}
    </RadixTabs.Root>
  );
}
