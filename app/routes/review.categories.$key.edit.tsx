import { data, redirect } from "react-router";

import { CategoryFormPage } from "~/features/categories/components/category-form-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { listCategories } from "~/lib/categories/categories.server";
import { saveCategoryForm } from "~/lib/categories/manage.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.categories.$key.edit";

export function meta() {
  return [{ title: "Edit category - Kintrae" }, noindexMeta];
}

async function requireCategory(request: Request, params: Route.LoaderArgs["params"]) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const session = await requireCurator(
    request,
    localizePath(locale, `/review/categories/${params.key}/edit`),
  );
  const records = await listCategories(session.supabase);
  const category = records.find((record) => record.key === params.key);

  if (!category) {
    throw new Response("Not found", { headers: session.headers, status: 404 });
  }

  return { ...session, category, locale, records };
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const { category, headers } = await requireCategory(request, params);

  return data({ category }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const { category, headers, locale, records, supabase } = await requireCategory(request, params);

  try {
    const result = await saveCategoryForm(supabase, await request.formData(), {
      editingKey: category.key,
      records,
    });

    if (result.kind === "invalid") {
      return data({ errors: result.errors, values: result.values }, { headers, status: 400 });
    }

    return redirect(`${localizePath(locale, "/review/categories")}?saved=${result.key}`, {
      headers,
    });
  } catch (error) {
    console.error("Unable to update category.", error);

    return data(
      { formError: translate(locale, "Could not save the category. Please try again.") },
      { headers, status: 500 },
    );
  }
}

export default function EditCategoryRoute({ actionData, loaderData }: Route.ComponentProps) {
  const { category } = loaderData;

  return (
    <CategoryFormPage
      editingKey={category.key}
      errors={actionData && "errors" in actionData ? actionData.errors : undefined}
      formError={actionData && "formError" in actionData ? actionData.formError : undefined}
      values={
        actionData && "values" in actionData
          ? actionData.values
          : {
              icon: category.icon,
              key: category.key,
              nameEn: category.names.en,
              namePt: category.names.pt,
              palette: category.palette,
            }
      }
    />
  );
}
