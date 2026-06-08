import { Link } from "react-router";
import { Icon } from "~/components/icons";
import { getCategory } from "~/lib/organizations/fixtures";
import type { OrganizationSummary } from "~/lib/organizations/types";
import * as styles from "./organization-preview.css";

export function OrganizationPreview({ organization }: { organization: OrganizationSummary }) {
  const category = getCategory(organization.primaryCategory);
  return (
    <article className={styles.preview}>
      <div className={styles.image} role="img" aria-label="Community venue interior" />
      <div className={styles.copy}>
        <p className={styles.category} style={{ color: category.text }}>{organization.categories.join(" / ")}</p>
        <h2>{organization.name}</h2>
        <p className={styles.meta}><Icon name="map-pin" />{organization.neighborhood}, {organization.city}</p>
        <p>{organization.shortDescription}</p>
        <p className={styles.status}><strong>{organization.distanceLabel}</strong> from the city center</p>
        <div className={styles.actions}>
          <Link className={styles.primary} to={`/organizations/${organization.slug}`}>View profile</Link>
          <button type="button"><Icon name="bookmark" /> Save</button>
        </div>
      </div>
    </article>
  );
}
