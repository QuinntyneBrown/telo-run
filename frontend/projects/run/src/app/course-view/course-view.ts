import type { AfterViewInit, ElementRef, OnDestroy } from '@angular/core';
import { Component, inject, input, output, signal, viewChild } from '@angular/core';
import { COURSE_SCENE, LOCAL_STORE, type CourseScene } from '@telo-run/api';
import type { RaceFrame } from '@telo-run/domain';
import { SettingsRepository } from '@telo-run/infrastructure';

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
  private readonly store = inject(LOCAL_STORE);
  /** The scene could not start, so the run is on the simple view without having asked for it. */
  readonly failed = output();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('scene');
  protected readonly credit = signal('');

  private scene: CourseScene | null = null;
  private asked = 0;
  private closed = false;

  async ngAfterViewInit(): Promise<void> {
    if (!this.makeScene) return;
    try {
      const { courseView, quality, motion } = await new SettingsRepository(this.store).read();
      if (courseView === 'simple' || this.closed) return;
      // A steady camera, where the runner or else their device asks for less motion.
      const still =
        motion === 'reduced' ||
        (motion === 'device' && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const scene = await this.makeScene(quality, still);
      const host = this.host().nativeElement;
      const opened = !this.closed && (await scene.open(host));
      if (!opened || this.closed) {
        scene.close();
        if (!this.closed) this.failed.emit();
        return;
      }
      this.scene = scene;
      this.draw();
      void this.readCredit();
    } catch {
      // The 3D code did not load. The run goes on without a picture.
      if (!this.closed) this.failed.emit();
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
