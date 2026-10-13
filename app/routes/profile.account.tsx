import { data, Form, redirect } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import * as styles from "~/features/profile/components/user-profile.css";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { deleteMemberAccount } from "~/lib/legal/account-data.server";

import type { Route } from "./+types/profile.account";

type AccountActionError = "assisted" | "confirmation" | "failed" | "session";

function isAccountActionError(value: unknown): value is AccountActionError {
  return (
    value === "assisted" || value === "confirmation" || value === "failed" || value === "session"
  );
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers } = await requireUser(request, localizePath(locale, "/profile/account"));

  return data({ locale }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/profile/account"),
  );
  const formData = await request.formData();

  if (formData.get("confirmation") !== "delete") {
    return data({ error: "confirmation", locale }, { headers, status: 400 });
  }

  const { data: sessionData } = await supabase.auth.getSession();

  if (!sessionData.session?.access_token) {
    return data({ error: "session", locale }, { headers, status: 401 });
  }

  try {
    await deleteMemberAccount(user.id, sessionData.session.access_token);
  } catch (error) {
    console.error("Account deletion failed", { error, userId: user.id });

    return data(
      {
        error:
          error instanceof Error && error.message === "assisted_deletion_required"
            ? "assisted"
            : "failed",
        locale,
      },
      { headers, status: 409 },
    );
  }

  return redirect(`${localizePath(locale, "/")}?accountDeleted=1`, { headers });
}

export default function AccountDataPage({ actionData, loaderData }: Route.ComponentProps) {
  const content =
    loaderData.locale === "pt"
      ? {
          back: "Voltar ao perfil",
          check: "Compreendo que esta ação é permanente.",
          delete: "Eliminar a minha conta",
          description: "Transfere uma cópia dos teus dados ou elimina permanentemente a tua conta.",
          errors: {
            assisted:
              "Esta conta tem responsabilidades administrativas ou registos de auditoria. Envia um pedido de eliminação para fazermos a revisão necessária.",
            confirmation: "Confirma que compreendes que a eliminação é permanente.",
            failed:
              "Não foi possível eliminar a conta. Tenta novamente ou envia um pedido de eliminação.",
            session: "A tua sessão expirou. Inicia sessão novamente.",
          },
          export: "Transferir os meus dados",
          exportHelp:
            "Recebe imediatamente um ficheiro JSON com os dados da conta e os registos associados.",
          eyebrow: "Dados da conta",
          request: "Enviar pedido de eliminação",
          warning:
            "A eliminação remove a conta, conteúdo privado e participações em ideias. As contribuições de diretório publicadas podem ser mantidas sem ligação à tua conta; os ficheiros enviados por ti são removidos.",
          title: "Exportar ou eliminar",
        }
      : {
          back: "Back to profile",
          check: "I understand that this action is permanent.",
          delete: "Delete my account",
          description: "Download a copy of your data or permanently delete your account.",
          errors: {
            assisted:
              "This account has administrative responsibilities or audit records. Submit a deletion request so we can complete the required review.",
            confirmation: "Confirm that you understand deletion is permanent.",
            failed: "We could not delete the account. Try again or submit a deletion request.",
            session: "Your session expired. Sign in again.",
          },
          export: "Download my data",
          exportHelp:
            "Get a JSON file containing your account data and associated records immediately.",
          eyebrow: "Account data",
          request: "Submit a deletion request",
          warning:
            "Deletion removes your account, private content, and idea participation. Published directory contributions may remain without a link to your account; files you uploaded are removed.",
          title: "Export or delete",
        };

  const actionError = isAccountActionError(actionData?.error) ? actionData.error : null;

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{content.eyebrow}</p>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.description}>{content.description}</p>
        </header>
        <section className={styles.accountSection}>
          <h2>{content.export}</h2>
          <p>{content.exportHelp}</p>
          <ButtonLink reloadDocument to={localizePath(loaderData.locale, "/profile/data-export")}>
            {content.export}
          </ButtonLink>
        </section>
        <section className={styles.dangerSection}>
          <h2>{content.delete}</h2>
          <p>{content.warning}</p>
          {actionError ? (
            <p className={styles.error} role="alert">
              {content.errors[actionError]}
            </p>
          ) : null}
          <Form method="post" className={styles.deleteForm}>
            <label className={styles.confirmation}>
              <input type="checkbox" name="confirmation" value="delete" required />
              <span>{content.check}</span>
            </label>
            <Button type="submit" variant="danger">
              {content.delete}
            </Button>
            <ButtonLink to={localizePath(loaderData.locale, "/legal/data-rights/request")}>
              {content.request}
            </ButtonLink>
          </Form>
        </section>
        <ButtonLink to={localizePath(loaderData.locale, "/profile")}>{content.back}</ButtonLink>
      </main>
    </div>
  );
}
