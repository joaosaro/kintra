import { data, redirect } from "react-router";

import { CategoryDeletePage } from "~/features/categories/components/category-delete-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import {
  deleteCategoryWithReplacement,
  loadCategoryDeletion,
} from "~/lib/categories/manage.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.categories.$key.delete";

export function meta() {
  return [{ title: "Delete category - Kintrae" }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/review/categories/${params.key}/delete`),
  );
  const deletion = await loadCategoryDeletion(supabase, params.key);

  if (!deletion) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return data(deletion, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/review/categories/${params.key}/delete`),
  );

  try {
    const result = await deleteCategoryWithReplacement(
      supabase,
      params.key,
      await request.formData(),
    );

    if (result.kind === "not_found") {
      throw new Response("Not found", { headers, status: 404 });
    }

    // Someone else deleted it first: the curator's goal is met, so just go back to the list.
    if (result.kind === "already_deleted") {
      return redirect(localizePath(locale, "/review/categories"), { headers });
    }

    if (result.kind === "missing_replacement") {
      return data(
        { error: translate(locale, "Choose a replacement category and confirm before deleting.") },
        { headers, status: 400 },
      );
    }

    const search = new URLSearchParams({
      deleted: params.key,
      moved: String(result.moved.organizations + result.moved.ideas),
    });

    return redirect(`${localizePath(locale, "/review/categories")}?${search.toString()}`, {
      headers,
    });
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }

    console.error("Unable to delete category.", error);

    return data(
      { error: translate(locale, "Could not delete the category. Please try again.") },
      { headers, status: 500 },
    );
  }
}

export default function DeleteCategoryRoute({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <CategoryDeletePage
      category={loaderData.category}
      error={actionData?.error}
      replacements={loaderData.replacements}
    />
  );
}
