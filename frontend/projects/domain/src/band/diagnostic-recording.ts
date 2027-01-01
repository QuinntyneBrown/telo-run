export interface RecordedFrame {
  ms: number;
  direction: 'in' | 'out';
  service: string;
  characteristic: string;
  bytes: Uint8Array;
  /** What the decoder made of it. */
  decoded: string;
}

const MOST_ENTRIES = 20_000;
const MOST_CHARACTERS = 3_000_000;

const hex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(' ');

/** The frames and notes of one recording. It is off until the runner turns it on, and stays on the device. */
export class DiagnosticRecording {
  private recording = false;
  private lines: string[] = [];
  private characters = 0;
  private dropped = 0;

  get on(): boolean {
    return this.recording;
  }

  get count(): number {
    return this.lines.length;
  }

  start(): void {
    this.recording = true;
  }

  stop(): void {
    this.recording = false;
  }

  frame(item: RecordedFrame): void {
    this.add(
      [
        item.ms,
        item.direction,
        item.service,
        item.characteristic,
        hex(item.bytes),
        item.decoded,
      ].join('\t'),
    );
  }

  note(ms: number, text: string): void {
    this.add(`${ms}\tnote\t${text.replace(/[\t\n\r]+/g, ' ')}`);
  }

  clear(): void {
    this.lines = [];
    this.characters = 0;
    this.dropped = 0;
  }

  /** The file the runner saves. */
  text(): string {
    const head = ['Telo Run diagnostic recording. It holds device names and heart rate data.'];
    if (this.dropped > 0) head.push(`${this.dropped} older entries were dropped.`);
    return [...head, ...this.lines, ''].join('\n');
  }

  private add(line: string): void {
    if (!this.recording) return;
    this.lines.push(line);
    this.characters += line.length + 1;
    let drop = 0;
    while (this.lines.length - drop > MOST_ENTRIES || this.characters > MOST_CHARACTERS)
      this.characters -= (this.lines[drop++]?.length ?? 0) + 1;
    if (drop > 0) {
      this.lines.splice(0, drop);
      this.dropped += drop;
    }
  }
}
