// The sizes of the book map (app/components/book_map.jsx).

/**
 * "05" → "5"; "P", "B", "A1" stay.
 * @param {string} n
 * @returns {string}
 */
export function chipNumber(n) {
  return /^\d+$/.test(n) ? String(Number(n)) : n;
}

/**
 * The smallest average chip, as a share of the row. Below it, most chips are at
 * their minimum width and look equal.
 */
const MIN_AVERAGE = 0.16;

/**
 * The width of each chapter's chip as a share of the row, in the order of the
 * book; null if a chapter has no length.
 * @param {{ chapters: { length?: number }[] }[]} parts
 * @returns {number[] | null}
 */
export function chipShares(parts) {
  const lengths = parts.flatMap((p) => p.chapters.map((c) => c.length ?? 0));
  const total = lengths.reduce((sum, n) => sum + n, 0);
  if (
    total === 0 ||
    parts.some((p) => p.chapters.some((c) => c.length === undefined))
  ) {
    return null;
  }
  const longestPart = Math.max(
    ...parts.map((p) =>
      p.chapters.reduce((sum, c) => sum + (c.length ?? 0), 0),
    ),
  );
  const average = total / lengths.length / longestPart;
  const rows = Math.max(1, Math.ceil(MIN_AVERAGE / average));
  return lengths.map((n) => Math.min(1, (n / longestPart) * rows));
}
