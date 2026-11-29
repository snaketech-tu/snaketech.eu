import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { I18n } from '../../../core/i18n';
import { animate, fitCanvas, onWindow, prefersReducedMotion } from '../../../core/motion';
import { KeyArt, PROJECTS } from '../../../core/projects';
import { SITE } from '../../../core/site';
import { AZURE } from '../../../core/theme';

/** Projects: a character-select style picker with thumb list, name plate and key art. */
@Component({
  selector: 'app-projects',
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly projects = PROJECTS;

  /** The selected project. */
  protected readonly selected = signal(0);
  /** The project currently on screen; follows `selected` after the exit transition. */
  protected readonly shown = signal(0);
  protected readonly leaving = signal(false);

  protected readonly project = computed(() => this.projects[this.shown()]);
  protected readonly number = computed(() => String(this.shown() + 1).padStart(2, '0'));
  protected readonly total = String(PROJECTS.length).padStart(2, '0');
  protected readonly description = computed(() => {
    const p = this.project();
    const t = this.i18n.t();
    return (
      p.description?.[this.i18n.lang()] ??
      (p.status === 'locked' ? t.phLocked : p.status === 'soon' ? t.phSoon : t.ph)
    );
  });

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('keyart');
  private readonly thumbs = viewChildren<ElementRef<HTMLButtonElement>>('thumb');
  private readonly destroyRef = inject(DestroyRef);
  private swapTimer?: ReturnType<typeof setTimeout>;
  private tick = 0;

  constructor() {
    afterNextRender(() => this.startKeyArt());
  }

  protected show(index: number): void {
    const next = (index + this.projects.length) % this.projects.length;
    this.selected.set(next);
    clearTimeout(this.swapTimer);
    if (prefersReducedMotion()) {
      this.shown.set(next);
      return;
    }
    this.leaving.set(true);
    this.swapTimer = setTimeout(() => {
      this.shown.set(next);
      this.leaving.set(false);
    }, 260);
  }

  /** Arrow keys move through the thumb list. */
  protected onKey(event: KeyboardEvent): void {
    const step =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    this.show(this.selected() + step);
    this.thumbs()[this.selected()]?.nativeElement.focus();
  }

  /** Animated placeholder art, drawn until a project has real screenshots. */
  private startKeyArt(): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    fitCanvas(canvas, ctx);
    const loop = animate(
      canvas,
      () => this.drawKeyArt(canvas, ctx, this.project().art),
      this.destroyRef,
    );
    onWindow(
      'resize',
      () => {
        fitCanvas(canvas, ctx);
        loop.redraw();
      },
      this.destroyRef,
    );
  }

  private drawKeyArt(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, art: KeyArt): void {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const t = this.tick++;
    ctx.clearRect(0, 0, w, h);

    if (art === 'rings') {
      const unit = h / 20;
      ctx.lineWidth = 2;
      for (let i = 1; i < 9; i++) {
        ctx.strokeStyle = i % 3 === 0 ? AZURE : `rgba(255,255,255,${0.1 + i * 0.07})`;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, i * unit, t * 0.012 * i, t * 0.012 * i + Math.PI * 1.2);
        ctx.stroke();
      }
    }

    if (art === 'bars') {
      const count = 48;
      const bar = w / count;
      for (let i = 0; i < count; i++) {
        const v =
          ((Math.sin(i * 0.42 + t * 0.035) * Math.cos(i * 0.13 - t * 0.02) + 1) / 2) * 0.85 + 0.08;
        const fade = ctx.createLinearGradient(0, h, 0, h - v * h);
        fade.addColorStop(0, 'rgba(255,255,255,.05)');
        fade.addColorStop(1, 'rgba(255,255,255,.85)');
        ctx.fillStyle = i % 8 === 3 ? AZURE : fade;
        ctx.fillRect(i * bar + 1.5, h - v * h * 0.85, bar - 3, v * h * 0.85);
      }
    }

    if (art === 'cubes') {
      const size = 30;
      ctx.lineWidth = 1;
      for (let i = -1; i < w / size + 1; i++) {
        for (let j = 0; j < h / size + 1; j++) {
          const v = (Math.sin(i * 0.6 + j * 0.8 + t * 0.03) + 1) / 2;
          const pad = 5 + v * 5;
          ctx.strokeStyle = v > 0.93 ? AZURE : `rgba(255,255,255,${0.05 + v * 0.5})`;
          ctx.strokeRect(i * size + pad, j * size + pad, size - pad * 2, size - pad * 2);
        }
      }
    }

    if (art === 'nodes') {
      // a small cluster: nodes drift on slow orbits and link up when they come close
      const nodes = Array.from({ length: 16 }, (_, i) => ({
        x: w / 2 + Math.cos(i * 2.4 + t * 0.004 * (1 + (i % 3))) * w * (0.14 + (i % 5) * 0.07),
        y: h / 2 + Math.sin(i * 1.7 + t * 0.005 * (1 + (i % 4))) * h * (0.12 + (i % 4) * 0.08),
      }));
      const reach = Math.min(w, h) * 0.34;
      ctx.lineWidth = 1;
      nodes.forEach((a, i) => {
        for (const b of nodes.slice(i + 1)) {
          const gap = Math.hypot(a.x - b.x, a.y - b.y);
          if (gap > reach) continue;
          ctx.strokeStyle = `rgba(255,255,255,${0.32 * (1 - gap / reach)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      });
      nodes.forEach((n, i) => {
        ctx.fillStyle = i % 4 === 0 ? AZURE : 'rgba(255,255,255,.85)';
        ctx.fillRect(n.x - 4, n.y - 4, 8, 8);
      });
    }

    if (art === 'wave') {
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 4; k++) {
        ctx.strokeStyle = k === 3 ? AZURE : `rgba(255,255,255,${0.2 + k * 0.18})`;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const y =
            h / 2 +
            Math.sin(x * 0.014 + t * 0.04 + k) * h * 0.16 * Math.sin(t * 0.01 + k + 1) +
            Math.sin(x * 0.04 - t * 0.03) * h * 0.04;
          if (x) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    }
  }
}
