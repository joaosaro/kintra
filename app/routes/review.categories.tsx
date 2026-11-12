import { data } from "react-router";

import { CategoryListPage } from "~/features/categories/components/category-list-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { handleCategoryListAction, loadCategoryList } from "~/lib/categories/manage.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.categories";

export function meta() {
  return [{ title: "Categories - Kintrae" }, noindexMeta];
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
        deleted: searchParams.get("deleted"),
        moved: Number(searchParams.get("moved") ?? 0),
        saved: searchParams.get("saved"),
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

    return data(result, { headers, status: result.ok ? 200 : 400 });
  } catch (error) {
    console.error("Unable to reorder categories.", error);

    return data({ ok: false as const }, { headers, status: 500 });
  }
}

export default function ReviewCategoriesRoute({ loaderData }: Route.ComponentProps) {
  return <CategoryListPage categories={loaderData.categories} notice={loaderData.notice} />;
}
