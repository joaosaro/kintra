import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import * as styles from "./connection-count.css";

type ConnectionCountProps = {
  count: number;
};

/** People connected to a listing: an icon and the total, hidden when nobody is. */
export function ConnectionCount({ count }: ConnectionCountProps) {
  const { t } = useTranslation();

  if (count <= 0) {
    return null;
  }

  const label = t(count === 1 ? "{{count}} person connected" : "{{count}} people connected", {
    count,
  });

  return (
    <span className={styles.connectionCount} title={label}>
      <Icon name="users" />
      <span aria-hidden="true">{count}</span>
      <span className={styles.visuallyHidden}>{label}</span>
    </span>
  );
}
