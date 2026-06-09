import { Link } from "react-router";
import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { categories, getCategory } from "~/lib/organizations/fixtures";
import type { CategoryKey, OrganizationSummary } from "~/lib/organizations/types";
import * as styles from "./results-panel.css";

export function ResultsPanel({ organizations, query, category, onQueryChange, onCategoryChange, onSelect, isAuthenticated }: { organizations: OrganizationSummary[]; query: string; category: CategoryKey | "all"; onQueryChange: (value: string) => void; onCategoryChange: (value: CategoryKey | "all") => void; onSelect: (slug: string) => void; isAuthenticated: boolean }) {
  return (
    <aside className={styles.panel} aria-label="Organization results">
      <form className={styles.search} role="search" aria-label="Discover organizations">
        <select aria-label="City" defaultValue="lisbon"><option value="lisbon">Lisbon</option></select>
        <select aria-label="Category" value={category} onChange={(event) => onCategoryChange(event.target.value as CategoryKey | "all")}>
          <option value="all">All types</option>
          {categories.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select>
        <input type="search" aria-label="Search organizations" placeholder="Search places, initiatives..." value={query} onChange={(event) => onQueryChange(event.target.value)} />
      </form>
      <div className={styles.meta}><strong>{organizations.length} results</strong><span>Sort: Relevance</span></div>
      <div className={styles.list}>
        {organizations.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="search" />
            <p>No organizations found here yet.</p>
            {isAuthenticated ? (
              <Link to="/submit" className={styles.emptyAction}>Add your organization</Link>
            ) : (
              <Link to="/login" className={styles.emptyAction}>Sign in to add yours</Link>
            )}
          </div>
        ) : (
          organizations.map((organization) => {
            const color = getCategory(organization.primaryCategory);
            return <article className={styles.row} key={organization.slug}>
              <button className={styles.select} type="button" aria-label={`Select ${organization.name}`} onClick={() => onSelect(organization.slug)} />
              <CategoryMark category={organization.primaryCategory} />
              <div className={styles.copy}>
                <div className={styles.heading}><Link to={`/organizations/${organization.slug}`}>{organization.name}</Link><span>{organization.neighborhood}</span></div>
                <p className={styles.category} style={{ color: color.text }}>{organization.categories.join(" / ")}</p>
                <p>{organization.shortDescription}</p>
              </div>
              <button className={styles.save} type="button" aria-label={`Save ${organization.name}`}><Icon name="bookmark" /></button>
            </article>;
          })
        )}
      </div>
    </aside>
  );
}
