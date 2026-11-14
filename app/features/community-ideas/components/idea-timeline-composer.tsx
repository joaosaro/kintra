import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button } from "~/components/ui/button";

import * as styles from "./community-idea-detail.css";

type Props = {
  /** "update": organizer progress for everyone. "reply": a message in the conversation. */
  kind: "update" | "reply";
};

export function IdeaTimelineComposer({ kind }: Props) {
  const { t } = useTranslation();
  const isUpdate = kind === "update";
  const fieldId = isUpdate ? "updateBody" : "replyBody";

  return (
    <Form className={styles.composer} method="post">
      <input name="intent" type="hidden" value={isUpdate ? "add-update" : "add-reply"} />
      <div className={styles.field}>
        <label htmlFor={fieldId}>{isUpdate ? t("Share an update") : t("Reply")}</label>
        <textarea
          id={fieldId}
          name="body"
          maxLength={isUpdate ? 1600 : 1200}
          minLength={5}
          placeholder={
            isUpdate
              ? t("Next steps, meeting plans, or what you still need.")
              : t("Ask a question or say how you can help.")
          }
          required
          rows={isUpdate ? 3 : 2}
        />
      </div>
      <label className={styles.check}>
        <input name="ageConfirmation" type="checkbox" value="yes" required />
        <span>
          {t("I confirm I am at least 18 and will not post for someone under 18.")}
          <span className={styles.finePrint}>
            {t("Kintrae does not collect government ID for this check by default.")}
          </span>
        </span>
      </label>
      <div className={styles.buttonRow}>
        <Button type="submit" variant="primary">
          {isUpdate ? t("Post update") : t("Post reply")}
        </Button>
      </div>
    </Form>
  );
}
