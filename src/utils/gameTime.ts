/** A null start time represents a dealt game awaiting its first successful move. */
export function elapsedGameSeconds(startTime: number | null, endTime?: number, now = Date.now()): number {
  if (startTime === null) return 0;
  return Math.max(0, Math.floor(((endTime ?? now) - startTime) / 1000));
}
