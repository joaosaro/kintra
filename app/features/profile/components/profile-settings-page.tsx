import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AccountDefaultsSection } from "./account-defaults-section";
import { ContactPreferencesSection } from "./contact-preferences-section";
import { ProfileSettingsForm } from "./profile-settings-form";
import * as styles from "./user-profile.css";

import type { ProfileSettingsError, ProfileSettingsIntent } from "~/lib/profile/profile-settings";
import type {
  ProfileSettings,
  ProfileSettingsActionResult,
} from "~/lib/profile/profile-settings.server";

type ProfileSettingsPageProps = {
  result?: ProfileSettingsActionResult;
  settings: ProfileSettings;
};

const errorMessages = {
  avatarTooLarge: "Choose an image of 2 MB or less.",
  avatarType: "Choose a JPEG, PNG or WebP image.",
  avatarUnreadable: "We could not read that image. Try a different file.",
  nameRequired: "Enter a display name.",
  nameTooLong: "Use 80 characters or fewer.",
  saveFailed: "We could not save your profile. Try again.",
} as const satisfies Record<ProfileSettingsError, string>;

const successMessages = {
  contactPreferences: "Your email preferences were saved.",
  save: "Your profile was saved.",
  useAccount: "Your profile now uses your sign-in account details.",
} as const satisfies Record<ProfileSettingsIntent, string>;

export function ProfileSettingsPage({ result, settings }: ProfileSettingsPageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const error = result && !result.ok ? result.error : null;
  const nameError = error === "nameRequired" || error === "nameTooLong";

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Your account")}</p>
          <h1 className={styles.title}>{t("Edit profile")}</h1>
          <p className={styles.description}>
            {t("Choose how your name and picture appear to other people on Kintrae.")}
          </p>
        </header>
        {result?.ok ? <Alert tone="success">{t(successMessages[result.saved])}</Alert> : null}
        {error && !nameError ? <Alert tone="error">{t(errorMessages[error])}</Alert> : null}
        <ProfileSettingsForm
          nameError={nameError ? t(errorMessages[error]) : undefined}
          settings={settings}
        />
        {settings.contactPreferences ? (
          <ContactPreferencesSection preferences={settings.contactPreferences} />
        ) : null}
        <AccountDefaultsSection account={settings.account} email={settings.email} />
        <ButtonLink to={localizedPath("/profile")}>{t("Back to profile")}</ButtonLink>
      </main>
    </div>
  );
}
