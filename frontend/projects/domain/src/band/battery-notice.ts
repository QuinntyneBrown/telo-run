const lowPercent = 15;

/** The low battery message, once in a session (L2-023). */
export function batteryNotice(
  percent: number | null,
  shown: boolean,
): { message?: string; shown: boolean } {
  if (shown || percent === null || percent > lowPercent) return { shown };
  return { message: `Band battery is low: ${percent} %`, shown: true };
}
