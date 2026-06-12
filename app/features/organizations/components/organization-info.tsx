import { type IconName, Icon } from "~/components/icons";

import * as styles from "./organization-info.css";

export function Info({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.infoRow}>
      <Icon name={icon} />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}
