const longest = 40;

/** A device's name is untrusted: control characters go and it is cut to 40 characters (L2-090). */
export function cleanDeviceName(name: string | undefined): string {
  const clean = (name ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, longest);
  return clean || 'Unnamed device';
}
