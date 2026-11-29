import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { animate, fitCanvas, onWindow } from '../core/motion';
import { KeyArt } from '../core/projects';
import { AZURE } from '../core/theme';

/** Animated line art on a dark frame. Stands in for a screenshot, or plays behind one. */
@Component({
  selector: 'app-key-art',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host,
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class KeyArtCanvas {
  readonly art = input.required<KeyArt>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private tick = 0;

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      fitCanvas(canvas, ctx);
      const loop = animate(
        canvas,
        () => draw(ctx, canvas.clientWidth, canvas.clientHeight, this.tick++, this.art()),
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
    });
  }
}

const white = (alpha: number) => `rgba(255,255,255,${alpha})`;

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, art: KeyArt): void {
  ctx.clearRect(0, 0, w, h);

  switch (art) {
    case 'rings': {
      const unit = h / 20;
      ctx.lineWidth = 2;
      for (let i = 1; i < 9; i++) {
        ctx.strokeStyle = i % 3 === 0 ? AZURE : white(0.1 + i * 0.07);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, i * unit, t * 0.012 * i, t * 0.012 * i + Math.PI * 1.2);
        ctx.stroke();
      }
      break;
    }

    case 'bars': {
      const count = 48;
      const bar = w / count;
      for (let i = 0; i < count; i++) {
        const v =
          ((Math.sin(i * 0.42 + t * 0.035) * Math.cos(i * 0.13 - t * 0.02) + 1) / 2) * 0.85 + 0.08;
        const fade = ctx.createLinearGradient(0, h, 0, h - v * h);
        fade.addColorStop(0, white(0.05));
        fade.addColorStop(1, white(0.85));
        ctx.fillStyle = i % 8 === 3 ? AZURE : fade;
        ctx.fillRect(i * bar + 1.5, h - v * h * 0.85, bar - 3, v * h * 0.85);
      }
      break;
    }

    case 'cubes': {
      const size = 30;
      ctx.lineWidth = 1;
      for (let i = -1; i < w / size + 1; i++) {
        for (let j = 0; j < h / size + 1; j++) {
          const v = (Math.sin(i * 0.6 + j * 0.8 + t * 0.03) + 1) / 2;
          const pad = 5 + v * 5;
          ctx.strokeStyle = v > 0.93 ? AZURE : white(0.05 + v * 0.5);
          ctx.strokeRect(i * size + pad, j * size + pad, size - pad * 2, size - pad * 2);
        }
      }
      break;
    }

    case 'wave': {
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 4; k++) {
        ctx.strokeStyle = k === 3 ? AZURE : white(0.2 + k * 0.18);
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
      break;
    }

    // a small cluster: nodes drift on slow orbits and link up when they come close
    case 'nodes': {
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
          ctx.strokeStyle = white(0.32 * (1 - gap / reach));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      });
      nodes.forEach((n, i) => {
        ctx.fillStyle = i % 4 === 0 ? AZURE : white(0.85);
        ctx.fillRect(n.x - 4, n.y - 4, 8, 8);
      });
      break;
    }

    // log lines scrolling upwards; now and then one stands out
    case 'logs': {
      const row = 16;
      const offset = (t * 0.4) % row;
      const first = Math.floor((t * 0.4) / row);
      for (let j = -1; j < h / row + 1; j++) {
        const line = first + j;
        const y = j * row - offset + row / 2;
        const noise = Math.abs(Math.sin(line * 12.9898) * 43758.5453) % 1;
        const marked = line % 7 === 3;
        ctx.fillStyle = marked ? AZURE : white(0.12 + noise * 0.3);
        ctx.fillRect(w * 0.06, y, w * 0.06, 3);
        ctx.fillRect(w * 0.15, y, w * (0.2 + noise * 0.6), 3);
        if (marked) ctx.fillRect(w * 0.02, y - 4, 3, 11);
      }
      break;
    }
  }
}
