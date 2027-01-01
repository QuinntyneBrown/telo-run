import type { AfterViewInit, ElementRef, OnDestroy } from '@angular/core';
import { Component, inject, input, signal, viewChild } from '@angular/core';
import { COURSE_SCENE, type CourseScene } from '@telo-run/api';
import type { RaceFrame } from '@telo-run/domain';

/**
 * The live course behind the run. It reads the race once for each frame the screen draws, and never changes it.
 * Where the scene cannot start, nothing shows and the run screen is the simple view (L2-066).
 */
@Component({
  selector: 'tr-course-view',
  templateUrl: './course-view.html',
  styleUrl: './course-view.scss',
})
export class CourseView implements AfterViewInit, OnDestroy {
  /** Gives the race as it is now. */
  readonly frame = input.required<() => RaceFrame>();

  private readonly makeScene = inject(COURSE_SCENE, { optional: true });
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('scene');
  protected readonly credit = signal('');

  private scene: CourseScene | null = null;
  private asked = 0;
  private closed = false;

  async ngAfterViewInit(): Promise<void> {
    if (!this.makeScene) return;
    try {
      const scene = await this.makeScene();
      const host = this.host().nativeElement;
      if (this.closed || !(await scene.open(host)) || this.closed) {
        scene.close();
        return;
      }
      this.scene = scene;
      this.draw();
      void this.readCredit();
    } catch {
      // The 3D code did not load. The run goes on without a picture.
    }
  }

  ngOnDestroy(): void {
    this.closed = true;
    cancelAnimationFrame(this.asked);
    this.scene?.close();
    this.scene = null;
  }

  private draw(): void {
    this.scene?.show(this.frame()());
    this.asked = requestAnimationFrame(() => this.draw());
  }

  /** The map's makers are named one press away from where their work shows. */
  private async readCredit(): Promise<void> {
    const answer = await fetch('assets/world/place/place.json').catch(() => null);
    if (!answer?.ok) return;
    const place = (await answer.json()) as { attribution?: string };
    this.credit.set(place.attribution ?? '');
  }
}
