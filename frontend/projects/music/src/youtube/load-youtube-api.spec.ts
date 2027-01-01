// Acceptance Test
// Traces to: L2-072, L2-073
// Description: the script loads once from YouTube, and a failed load can be tried again
import { loadYouTubeApi, resetYouTubeLoader } from './load-youtube-api';

describe('loadYouTubeApi', () => {
  afterEach(() => {
    resetYouTubeLoader();
    document.head.querySelectorAll('script').forEach((script) => script.remove());
    delete (window as { YT?: unknown }).YT;
  });

  const script = () => document.head.querySelector('script')!;

  it('adds one script and resolves when YouTube is ready', async () => {
    const first = loadYouTubeApi();
    const second = loadYouTubeApi();
    expect(document.head.querySelectorAll('script')).toHaveLength(1);
    expect(script().src).toBe('https://www.youtube.com/iframe_api');
    const api = { Player: class {} };
    Object.assign(window, { YT: api });
    (window as unknown as { onYouTubeIframeAPIReady: () => void }).onYouTubeIframeAPIReady();
    await expect(first).resolves.toBe(api);
    await expect(second).resolves.toBe(api);
  });

  it('removes a script that failed, so a second try loads it again', async () => {
    const first = loadYouTubeApi();
    script().onerror!(new Event('error'));
    await expect(first).rejects.toThrow();
    expect(document.head.querySelector('script')).toBeNull();
    void loadYouTubeApi().catch(() => undefined);
    expect(document.head.querySelectorAll('script')).toHaveLength(1);
  });
});
