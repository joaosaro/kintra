import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link, useNavigation } from "react-router";

import { Button } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./profile-settings.css";

import type { ContactPreferences } from "~/lib/profile/contact-preferences";

type ContactPreferencesSectionProps = {
  preferences: ContactPreferences;
};

const options = [
  {
    hint: "Occasional reminders about what is missing.",
    label: "Help with my community's profile",
    name: "reminders",
  },
  {
    hint: "Ideas for sharing your page, inviting members to show their connection, taking part and appearing on Kintrae's social media.",
    label: "Invitations to share and be featured",
    name: "invitations",
  },
] as const;

export function ContactPreferencesSection({ preferences }: ContactPreferencesSectionProps) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const id = useId();
  const localizedPath = useLocalizedPath();
  const saving =
    navigation.state === "submitting" &&
    navigation.formData?.get("intent") === "contactPreferences";

  return (
    <section className={styles.preferences} aria-labelledby={`${id}-title`}>
      <h2 className={styles.preferencesTitle} id={`${id}-title`}>
        {t("Emails about your communities")}
      </h2>
      <p className={styles.preferencesIntro}>
        {t("Messages about submissions, claims and corrections are sent either way.")}{" "}
        {t("You can change this at any time.")}{" "}
        <Link className={styles.preferencesLink} to={localizedPath("/legal/outreach")}>
          {t("Read the community contact policy")}
        </Link>
      </p>
      {/* Remount on new values so the boxes show what was saved. */}
      <Form
        className={styles.preferencesForm}
        key={`${preferences.reminders}-${preferences.invitations}`}
        method="post"
      >
        {options.map((option) => (
          <label className={styles.preference} key={option.name}>
            <input
              className={styles.preferenceInput}
              type="checkbox"
              name={option.name}
              defaultChecked={preferences[option.name]}
              aria-labelledby={`${id}-${option.name}-label`}
              aria-describedby={`${id}-${option.name}-hint`}
            />
            <span>
              <span className={styles.preferenceLabel} id={`${id}-${option.name}-label`}>
                {t(option.label)}
              </span>
              <span className={styles.preferenceHint} id={`${id}-${option.name}-hint`}>
                {t(option.hint)}
              </span>
            </span>
          </label>
        ))}
        <div className={styles.formActions}>
          <Button type="submit" name="intent" value="contactPreferences" loading={saving}>
            {t("Save email preferences")}
          </Button>
        </div>
      </Form>
    </section>
  );
}
