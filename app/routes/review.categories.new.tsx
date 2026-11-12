import { data, redirect } from "react-router";

import { CategoryFormPage } from "~/features/categories/components/category-form-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { createCategoryFromForm } from "~/lib/categories/manage.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.categories.new";

export function meta() {
  return [{ title: "New category - Kintrae" }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers } = await requireCurator(request, localizePath(locale, "/review/categories/new"));

  return data(null, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/categories/new"),
  );

  try {
    const result = await createCategoryFromForm(supabase, await request.formData());

    if (result.kind === "invalid") {
      return data({ errors: result.errors, values: result.values }, { headers, status: 400 });
    }

    return redirect(`${localizePath(locale, "/review/categories")}?saved=${result.key}`, {
      headers,
    });
  } catch (error) {
    console.error("Unable to create category.", error);

    return data(
      { formError: translate(locale, "Could not save the category. Please try again.") },
      { headers, status: 500 },
    );
  }
}

export default function NewCategoryRoute({ actionData }: Route.ComponentProps) {
  return (
    <CategoryFormPage
      errors={actionData && "errors" in actionData ? actionData.errors : undefined}
      formError={actionData && "formError" in actionData ? actionData.formError : undefined}
      values={actionData && "values" in actionData ? actionData.values : undefined}
    />
  );
}
