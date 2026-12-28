export interface PostgrestLikeError {
  readonly code?: string | null;
  readonly message?: string | null;
}

/**
 * Returns true ONLY when Postgres/PostgREST reports a missing table or stale schema cache.
 * Never matches broad table-name substrings that could collide with RLS permission errors.
 */
export function isMissingTableError(
  error: PostgrestLikeError | null | undefined,
): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("could not find the table")
  );
}

/**
 * Returns true when Postgres/PostgREST rejects an operation due to RLS or table privilege.
 */
export function isRlsOrPermissionError(
  error: PostgrestLikeError | null | undefined,
): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  );
}
