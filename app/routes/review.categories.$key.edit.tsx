import { data, redirect } from "react-router";

import { CategoryFormPage } from "~/features/categories/components/category-form-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { getCategory } from "~/lib/categories/categories.server";
import { updateCategoryFromForm } from "~/lib/categories/manage.server";
import { categoryKeyPattern } from "~/lib/categories/validation";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.categories.$key.edit";

export function meta() {
  return [{ title: "Edit category - Kintrae" }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/review/categories/${params.key}/edit`),
  );
  const category = await getCategory(supabase, params.key);

  if (!category) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return data({ category }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/review/categories/${params.key}/edit`),
  );

  // A key that could never exist is a bad URL, not a category someone deleted.
  if (!categoryKeyPattern.test(params.key)) {
    throw new Response("Not found", { headers, status: 404 });
  }

  try {
    const result = await updateCategoryFromForm(supabase, await request.formData(), params.key);

    if (result.kind === "invalid") {
      return data({ errors: result.errors, values: result.values }, { headers, status: 400 });
    }

    // Deleted while the form was open. Redirect rather than re-render: the edit page can't load a
    // missing category, with or without JavaScript.
    if (result.kind === "deleted") {
      return redirect(
        `${localizePath(locale, "/review/categories")}?missing=${encodeURIComponent(params.key)}`,
        { headers },
      );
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
