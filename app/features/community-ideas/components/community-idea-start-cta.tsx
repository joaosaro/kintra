import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-ideas.css";

export function CommunityIdeaStartCta({ label }: { label: string }) {
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.startCta}>
      <div className={styles.startIllustration} aria-hidden="true">
        <span className={styles.illustrationSpark}>
          <Icon name="spark" />
        </span>
        <span className={styles.illustrationMap}>
          <i />
          <i />
        </span>
        <span className={styles.illustrationPersonOne} />
        <span className={styles.illustrationPersonTwo} />
        <span className={styles.illustrationPersonThree} />
        <span className={styles.illustrationPath} />
      </div>
      <ButtonLink
        className={styles.heroCta}
        leadingIcon={<Icon name="spark" />}
        size="lg"
        to={localizedPath("/ideas/new")}
        variant="primary"
      >
        {label}
      </ButtonLink>
    </div>
  );
}
