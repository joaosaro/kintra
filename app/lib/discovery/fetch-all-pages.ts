/**
 * Supabase's Data API caps every response at `max_rows` (1,000 by default),
 * silently truncating larger results. Fetches consecutive ranges until a short
 * page arrives or `limit` rows are collected. Queries must have a stable order.
 */
export const supabasePageSize = 1000;

export async function fetchAllPages<Row>(
  fetchPage: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: Row[] | null; error: { message: string } | null }>,
  { limit = Number.POSITIVE_INFINITY, pageSize = supabasePageSize } = {},
): Promise<Row[]> {
  const rows: Row[] = [];

  while (rows.length < limit) {
    const from = rows.length;
    const to = Math.min(from + pageSize, limit) - 1;
    const { data, error } = await fetchPage(from, to);

    if (error) {
      throw new Error(error.message);
    }

    const page = data ?? [];
    rows.push(...page);

    if (page.length < to - from + 1) {
      break;
    }
  }

  return rows;
}
