import type { Page } from '@playwright/test';

/**
 * Stands in for YouTube's player script, so that no test asks YouTube for anything. A video whose id starts with
 * `gone` answers with error 150, as one its owner does not allow does.
 */
const script = `
window.YT = {
  Player: class {
    constructor(host, options) {
      this.events = options.events;
      this.frame = document.createElement('iframe');
      this.frame.title = 'YouTube player';
      this.frame.dataset.host = options.host;
      host.replaceWith(this.frame);
      setTimeout(() => this.events.onReady());
    }
    loadVideoById(id) { this.frame.dataset.video = id; }
    playVideo() {
      const id = this.frame.dataset.video;
      setTimeout(() => id.startsWith('gone')
        ? this.events.onError({ data: 150 })
        : this.events.onStateChange({ data: 1 }));
    }
    pauseVideo() { setTimeout(() => this.events.onStateChange({ data: 2 })); }
    setVolume() {}
    destroy() { this.frame.remove(); }
  },
};
window.onYouTubeIframeAPIReady();
`;

export async function fakeYouTube(page: Page, blocked = false): Promise<string[]> {
  const asked: string[] = [];
  await page.route('https://www.youtube.com/iframe_api', async (route) => {
    asked.push(route.request().url());
    if (blocked) await route.abort();
    else await route.fulfill({ contentType: 'text/javascript', body: script });
  });
  return asked;
}
