import { CategoryMark } from "~/components/ui/category-mark";
import { useCategories } from "~/lib/categories/use-categories";

import * as styles from "./community-ideas.css";

import type { CSSProperties } from "react";
import type { CategoryKey } from "~/lib/organizations/types";

export function CommunityIdeaCategoryIllustration({ category }: { category: CategoryKey }) {
  const color = useCategories().get(category);

  return (
    <div
      className={styles.categoryIllustration}
      style={
        {
          "--idea-category-bg": color.tone,
          "--idea-category-fg": color.text,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <span className={styles.categoryIllustrationHalo} />
      <span className={styles.categoryIllustrationPanel}>
        <i />
        <i />
        <i />
      </span>
      <span className={styles.categoryIllustrationMark}>
        <CategoryMark category={color} />
      </span>
    </div>
  );
}
