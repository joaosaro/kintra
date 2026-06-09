import { SiteHeader } from "~/components/ui/site-header";
import type { AppRole } from "~/lib/auth/user";
import * as styles from "./user-profile.css";

const roleLabels: Record<AppRole, string> = {
  admin: "Admin",
  curator: "Curator",
  member: "Member",
};

type UserProfileProps = {
  profile: {
    email: string;
    name: string;
    role: AppRole;
  };
};

export function UserProfile({ profile }: UserProfileProps) {
  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Your account</p>
          <h1 className={styles.title}>Profile</h1>
          <p className={styles.description}>
            Your account information is read-only for now.
          </p>
        </header>

        <dl className={styles.details}>
          <div className={styles.row}>
            <dt className={styles.label}>Name</dt>
            <dd className={styles.value}>{profile.name}</dd>
          </div>
          <div className={styles.row}>
            <dt className={styles.label}>Email</dt>
            <dd className={styles.value}>{profile.email}</dd>
          </div>
          <div className={styles.row}>
            <dt className={styles.label}>Role</dt>
            <dd className={styles.value}>{roleLabels[profile.role]}</dd>
          </div>
        </dl>
      </main>
    </div>
  );
}
