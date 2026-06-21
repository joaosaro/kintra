import * as RadixTabs from "@radix-ui/react-tabs";

import * as styles from "./tabs.css";

import type { ReactNode } from "react";

type TabItem = {
  id: string;
  label: ReactNode;
  content: ReactNode;
};

export type TabsProps = {
  tabs: TabItem[];
  defaultValue?: string;
  label: string;
  className?: string;
  keepMounted?: boolean;
};

function classNames(...names: Array<string | undefined>) {
  return names.filter(Boolean).join(" ");
}

export function Tabs({ tabs, defaultValue, label, className, keepMounted = false }: TabsProps) {
  const initialTab = tabs.some((tab) => tab.id === defaultValue) ? defaultValue : tabs[0]?.id;

  return (
    <RadixTabs.Root className={classNames(styles.root, className)} defaultValue={initialTab}>
      <RadixTabs.List aria-label={label} className={styles.list}>
        {tabs.map((tab) => (
          <RadixTabs.Trigger className={styles.trigger} key={tab.id} value={tab.id}>
            {tab.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {tabs.map((tab) => {
        return (
          <RadixTabs.Content
            className={styles.panel}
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
