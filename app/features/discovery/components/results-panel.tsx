import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { cities, type CityKey } from "~/lib/organizations/cities";
import { categories, getCategory } from "~/lib/organizations/fixtures";
import type { CategoryKey, OrganizationSummary } from "~/lib/organizations/types";
import * as styles from "./results-panel.css";

function CategoryFilterChip({ category, onCategoryChange }: { category: CategoryKey | "all"; onCategoryChange: (value: CategoryKey | "all") => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selectedCat = category !== "all" ? categories.find((c) => c.key === category) : null;
  const filtered = categories.filter((c) => t(c.label).toLowerCase().includes(search.toLowerCase()));

  const close = () => { setOpen(false); setSearch(""); };

  return (
    <div className={styles.filterChipWrap}>
      {selectedCat ? (
        <button
          type="button"
          className={`${styles.filterChip} ${styles.filterChipActive}`}
          style={{ background: selectedCat.tone, color: selectedCat.text, borderColor: selectedCat.tone }}
          onClick={() => onCategoryChange("all")}
        >
          {t(selectedCat.label)} ×
        </button>
      ) : (
        <button type="button" className={styles.filterChip} onClick={() => setOpen((v) => !v)}>
          {t("Category")} ▾
        </button>
      )}
      {open && (
        <>
          <div className={styles.popoverBackdrop} onClick={close} />
          <div className={styles.popover} role="listbox">
            <input
              type="search"
              className={styles.popoverSearch}
              placeholder={t("Search categories...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            <div className={styles.popoverList}>
              {filtered.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => { onCategoryChange(item.key); close(); }}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function ResultsPanel({ organizations, query, category, city, onQueryChange, onCategoryChange, onCityChange, onSelect, isAuthenticated }: { organizations: OrganizationSummary[]; query: string; category: CategoryKey | "all"; city: CityKey; onQueryChange: (value: string) => void; onCategoryChange: (value: CategoryKey | "all") => void; onCityChange: (value: CityKey) => void; onSelect: (slug: string) => void; isAuthenticated: boolean }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  return (
    <aside className={styles.panel} aria-label={t("Organization results")}>
      <form className={styles.search} role="search" aria-label={t("Discover organizations")}>
        <select aria-label={t("City")} value={city} onChange={(e) => onCityChange(e.target.value as CityKey)}>
          {cities.map((c) => <option key={c.key} value={c.key}>{t(c.label)}</option>)}
        </select>
        <input type="search" aria-label={t("Search organizations")} placeholder={t("Search places, initiatives...")} value={query} onChange={(event) => onQueryChange(event.target.value)} />
      </form>
      <div className={styles.filters}>
        <CategoryFilterChip category={category} onCategoryChange={onCategoryChange} />
      </div>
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
