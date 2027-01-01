export type LinkResult =
  { kind: 'video'; videoId: string } | { kind: 'refused'; reason: 'notYouTube' | 'noVideo' };

const hosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'];
const videoId = /^[A-Za-z0-9_-]{11}$/;

const refused = (reason: 'notYouTube' | 'noVideo'): LinkResult => ({ kind: 'refused', reason });

/** Takes a pasted link and returns the video's identifier, never any other part of the text (L2-070). */
export function videoIdFrom(text: string): LinkResult {
  const typed = text.trim();
  let link: URL;
  try {
    link = new URL(/^[a-z][a-z0-9+.-]*:/i.test(typed) ? typed : `https://${typed}`);
  } catch {
    return refused('notYouTube');
  }
  if (link.protocol !== 'https:' && link.protocol !== 'http:') return refused('notYouTube');
  const path = link.pathname.split('/');
  let found: string | undefined | null;
  if (link.hostname === 'youtu.be') found = path[1];
  else if (!hosts.includes(link.hostname)) return refused('notYouTube');
  else if (link.pathname === '/watch') found = link.searchParams.get('v');
  else if (['shorts', 'live', 'embed'].includes(path[1] ?? '')) found = path[2];
  return found && videoId.test(found) ? { kind: 'video', videoId: found } : refused('noVideo');
}

/** Addresses are built from the identifier only. */
export const watchAddress = (id: string): string => `https://www.youtube.com/watch?v=${id}`;
