import type { YouTubeApi } from './youtube-player';

const SOURCE = 'https://www.youtube.com/iframe_api';

interface YouTubeWindow {
  YT?: YouTubeApi;
  onYouTubeIframeAPIReady?: () => void;
}

let loading: Promise<YouTubeApi> | null = null;

/** Loads YouTube's own player script once. Call it only after the runner accepted YouTube's terms. */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  const page = window as unknown as YouTubeWindow;
  loading ??= new Promise<YouTubeApi>((done, fail) => {
    if (page.YT?.Player) return done(page.YT);
    const script = document.createElement('script');
    script.src = SOURCE;
    script.onerror = () => {
      script.remove();
      loading = null;
      fail(new Error('YouTube could not be loaded.'));
    };
    page.onYouTubeIframeAPIReady = () => (page.YT ? done(page.YT) : fail(new Error('No player.')));
    document.head.append(script);
  });
  return loading;
}

/** For tests only. */
export const resetYouTubeLoader = (): void => void (loading = null);
