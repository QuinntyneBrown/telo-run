// Acceptance Test
// Traces to: L2-070
// Description: only an 11-character identifier is ever taken from a pasted link
import { videoIdFrom, watchAddress } from './youtube-link';

const id = 'xfgZRgPkoME';

describe('youtube links', () => {
  it('takes the identifier from every accepted form', () => {
    for (const link of [
      `https://www.youtube.com/watch?v=${id}`,
      `youtube.com/watch?v=${id}&t=30s`,
      `https://youtu.be/${id}?si=abc`,
      `https://youtube.com/shorts/${id}`,
      `https://www.youtube.com/live/${id}`,
      `https://www.youtube.com/embed/${id}`,
      `https://m.youtube.com/watch?feature=x&v=${id}`,
      `music.youtube.com/watch?v=${id}`,
      `  https://www.youtube.com/watch?v=${id}  `,
    ])
      expect(videoIdFrom(link)).toEqual({ kind: 'video', videoId: id });
  });

  it('refuses anything that is not a YouTube video', () => {
    for (const text of [
      '',
      'hello',
      'https://vimeo.com/12345678901',
      `https://evil.example/watch?v=${id}`,
    ])
      expect(videoIdFrom(text)).toEqual({ kind: 'refused', reason: 'notYouTube' });
    for (const text of [
      'https://www.youtube.com/playlist?list=PL123',
      'https://www.youtube.com/@somebody',
      'https://www.youtube.com/watch?v=short',
      'https://youtu.be/',
    ])
      expect(videoIdFrom(text)).toEqual({ kind: 'refused', reason: 'noVideo' });
  });

  it('never returns other parts of the text', () => {
    const answer = videoIdFrom(`https://youtube.com/watch?v=${id}&x=<script>alert(1)</script>`);
    expect(answer).toEqual({ kind: 'video', videoId: id });
    expect(videoIdFrom('https://youtube.com/watch?v=<script>al')).toEqual({
      kind: 'refused',
      reason: 'noVideo',
    });
    expect(videoIdFrom('javascript:alert(1)')).toEqual({ kind: 'refused', reason: 'notYouTube' });
    expect(watchAddress(id)).toBe(`https://www.youtube.com/watch?v=${id}`);
  });
});
