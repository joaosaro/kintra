import { data } from "react-router";

import { CategoryListPage } from "~/features/categories/components/category-list-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { handleCategoryListAction, loadCategoryList } from "~/lib/categories/manage.server";
import { categoryKeyPattern } from "~/lib/categories/validation";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.categories";

export function meta() {
  return [{ title: "Categories - Kintrae" }, noindexMeta];
}

// Only real keys are echoed into the alert, so a crafted link can't put arbitrary text there.
function parseCategoryKeyParam(value: string | null) {
  return value && categoryKeyPattern.test(value) ? value : null;
}

function parseMovedCount(value: string | null) {
  const count = Number(value ?? 0);

  return Number.isSafeInteger(count) && count >= 0 ? count : 0;
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/categories"),
  );
  const categories = await loadCategoryList(supabase);
  const searchParams = new URL(request.url).searchParams;

  return data(
    {
      categories,
      notice: {
        deleted: parseCategoryKeyParam(searchParams.get("deleted")),
        missing: parseCategoryKeyParam(searchParams.get("missing")),
        moved: parseMovedCount(searchParams.get("moved")),
        saved: parseCategoryKeyParam(searchParams.get("saved")),
      },
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/categories"),
  );

  try {
    const result = await handleCategoryListAction(supabase, await request.formData());

    // A missing category still answers 200 so the list revalidates and drops the row.
    return data(result, {
      headers,
      status: "reason" in result && result.reason === "bad_request" ? 400 : 200,
    });
  } catch (error) {
    console.error("Unable to reorder categories.", error);

    return data({ ok: false as const }, { headers, status: 500 });
  }
}

export default function ReviewCategoriesRoute({ loaderData }: Route.ComponentProps) {
  return <CategoryListPage categories={loaderData.categories} notice={loaderData.notice} />;
}
