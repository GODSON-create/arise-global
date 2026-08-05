/** Drops undefined keys so Supabase typed writes accept the payload. */
export function clean(values: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  ) as never;
}