const two = (value: number): string => String(value).padStart(2, '0');

/** Minutes and seconds, with hours when there are any. */
function parts(seconds: number, last: (seconds: number) => string): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const rest = last(seconds % 60);
  return hours > 0 ? `${hours}:${two(minutes)}:${rest}` : `${minutes}:${rest}`;
}

/** Passed time. It counts only whole seconds that are over. */
export function clockText(ms: number): string {
  return parts(Math.floor(ms / 1000), two);
}

/** A finish time to a tenth of a second. */
export function finishText(seconds: number): string {
  const tenths = Math.round(seconds * 10);
  return `${parts(Math.floor(tenths / 10), two)}.${tenths % 10}`;
}

/** Minutes and seconds for a kilometre, or a dash. */
export function paceText(seconds: number | null): string {
  if (seconds === null) return '—';
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${two(whole % 60)}`;
}

export function kilometresText(metres: number): string {
  return (metres / 1000).toFixed(2);
}

/** What follows the number of a place in English. */
export function placeSuffix(place: number): string {
  if (place % 100 >= 11 && place % 100 <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][place % 10] ?? 'th';
}
