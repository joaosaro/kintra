import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { Button } from "~/components/ui/button";
import { Field, TextInput } from "~/components/ui/field";
import { MAX_DISPLAY_NAME_LENGTH } from "~/lib/profile/profile-settings";

import { AvatarPicker } from "./avatar-picker";
import * as styles from "./profile-settings.css";

import type { ProfileSettings } from "~/lib/profile/profile-settings.server";

type ProfileSettingsFormProps = {
  nameError?: string;
  settings: ProfileSettings;
};

export function ProfileSettingsForm({ nameError, settings }: ProfileSettingsFormProps) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const saving = navigation.state === "submitting" && navigation.formData?.get("intent") === "save";

  return (
    <Form method="post" encType="multipart/form-data" className={styles.form}>
      <Field
        label={t("Display name")}
        error={nameError}
        hint={
          settings.account.name ? (
            <span data-replay="mask">
              {t("Your sign-in account uses “{{name}}”.", { name: settings.account.name })}
            </span>
          ) : undefined
        }
        required
      >
        <TextInput
          name="displayName"
          defaultValue={settings.name}
          maxLength={MAX_DISPLAY_NAME_LENGTH}
          autoComplete="name"
          required
        />
      </Field>
      <AvatarPicker
        key={settings.avatarUrl ?? "none"}
        currentUrl={settings.avatarUrl}
        name={settings.name}
      />
      <div className={styles.formActions}>
        <Button type="submit" name="intent" value="save" variant="primary" loading={saving}>
          {t("Save changes")}
        </Button>
      </div>
    </Form>
  );
}
