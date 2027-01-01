/** Read the verified saved role override; exclude routine Pager-time receipts. */
export function savedManualRoleReason(date?: string): string {
  if (!date) return '';
  const runtime = window as Window & {
    nightRoleOverrides?: Record<string, { reason?: unknown; assignments?: unknown }>;
    rawBaseForDate?: (date: string) => { date: string };
    validRoleAssignmentsForNight?: (base: { date: string }, assignments: unknown) => boolean;
  };
  const entry = runtime.nightRoleOverrides?.[date];
  const reason = typeof entry?.reason === 'string' ? entry.reason.trim() : '';
  if (!reason || /^(Pager tombola draw|Agreed Pager turns)( \(00:00\))?$/.test(reason)) return '';
  const base = runtime.rawBaseForDate?.(date);
  return base?.date === date && runtime.validRoleAssignmentsForNight?.(base, entry?.assignments) ? reason : '';
}
