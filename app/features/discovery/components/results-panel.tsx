import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { categories, getCategory } from "~/lib/organizations/fixtures";
import type { CategoryKey, OrganizationSummary } from "~/lib/organizations/types";
import * as styles from "./results-panel.css";

export function ResultsPanel({ organizations, query, category, onQueryChange, onCategoryChange, onSelect, isAuthenticated }: { organizations: OrganizationSummary[]; query: string; category: CategoryKey | "all"; onQueryChange: (value: string) => void; onCategoryChange: (value: CategoryKey | "all") => void; onSelect: (slug: string) => void; isAuthenticated: boolean }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  return (
    <aside className={styles.panel} aria-label={t("Organization results")}>
      <form className={styles.search} role="search" aria-label={t("Discover organizations")}>
        <select aria-label={t("City")} defaultValue="lisbon"><option value="lisbon">{t("Lisbon")}</option></select>
        <select aria-label={t("Category")} value={category} onChange={(event) => onCategoryChange(event.target.value as CategoryKey | "all")}>
          <option value="all">{t("All types")}</option>
          {categories.map((item) => <option key={item.key} value={item.key}>{t(item.label)}</option>)}
        </select>
        <input type="search" aria-label={t("Search organizations")} placeholder={t("Search places, initiatives...")} value={query} onChange={(event) => onQueryChange(event.target.value)} />
      </form>
      <div className={styles.meta}><strong>{t(organizations.length === 1 ? "{{count}} result" : "{{count}} results", { count: organizations.length })}</strong><span>{t("Sort: Relevance")}</span></div>
      <div className={styles.list}>
        {organizations.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="search" />
            <p>{t("No organizations found here yet.")}</p>
            {isAuthenticated ? (
              <Link to={localizedPath("/submissions/new")} className={styles.emptyAction}>{t("Add your organization")}</Link>
            ) : (
              <Link to={localizedPath("/login")} className={styles.emptyAction}>{t("Sign in to add yours")}</Link>
            )}
          </div>
        ) : (
          organizations.map((organization) => {
            const color = getCategory(organization.primaryCategory);
            return <article className={styles.row} key={organization.slug}>
              <button className={styles.select} type="button" aria-label={t("Select {{name}}", { name: organization.name })} onClick={() => onSelect(organization.slug)} />
              <CategoryMark category={organization.primaryCategory} />
              <div className={styles.copy}>
                <div className={styles.heading}><Link to={localizedPath(`/organizations/${organization.slug}`)}>{organization.name}</Link><span>{organization.neighborhood}</span></div>
                <p className={styles.category} style={{ color: color.text }}>{organization.categories.join(" / ")}</p>
                <p>{organization.shortDescription}</p>
              </div>
              <button className={styles.save} type="button" aria-label={`${t("Save")} ${organization.name}`}><Icon name="bookmark" /></button>
            </article>;
          })
        )}
      </div>
    </aside>
  );
}
