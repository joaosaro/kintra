import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { Button } from "~/components/ui/button";

import { ProfileAvatar } from "./profile-avatar";
import * as styles from "./profile-settings.css";

import type { AccountIdentity } from "~/lib/auth/user";

type AccountDefaultsSectionProps = {
  account: AccountIdentity;
  email: string;
};

export function AccountDefaultsSection({ account, email }: AccountDefaultsSectionProps) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const restoring =
    navigation.state === "submitting" && navigation.formData?.get("intent") === "useAccount";
  const accountName = account.name ?? email.split("@")[0];

  return (
    <section className={styles.resetSection}>
      <h2>{t("Use your sign-in account")}</h2>
      <p>
        {t(
          "Go back to the name and picture from the account you signed in with. Any picture you uploaded is deleted.",
        )}
      </p>
      <div className={styles.accountIdentity}>
        <ProfileAvatar name={accountName} size="md" src={account.avatarUrl} />
        <span data-replay="mask">{accountName}</span>
      </div>
      <Form method="post">
        <Button type="submit" name="intent" value="useAccount" loading={restoring}>
          {t("Use sign-in account details")}
        </Button>
      </Form>
    </section>
  );
}
