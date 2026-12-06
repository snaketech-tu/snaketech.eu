import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { CatState } from '../core/cat-state';
import { Loop, animate, onWindow } from '../core/motion';
import { AZURE } from '../core/theme';
import { CAT, CatPart } from './cat-sprite';

/** idle: looks at the mouse. curious: looks around. sleep: eyes shut. wave: waves a paw. */
export type CatMood = 'idle' | 'curious' | 'sleep' | 'wave';

// Canvas size in art pixels, and where the sprite sits inside it. The space above is for the
// hat, the space at the sides for the hearts, the question mark and the Zs.
const OX = 4;
const OY = 8;
const W = CAT.width + 2 * OX;
const H = CAT.height + OY + 2;

type Sprite = readonly string[];
type Key = keyof typeof CAT.colors;

const HEART: Sprite = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];
const ZED: Sprite = ['XXXXX', '...X.', '..X..', '.X...', 'XXXXX'];
const QUESTION: Sprite = ['.XX.', 'X..X', '...X', '..X.', '.X..', '....', '.X..'];

const TAIL_SEQUENCE = [0, 1, 2, 1];

/** `base` with the changes of the given parts: a space keeps a pixel, anything else replaces it. */
function withParts(base: Sprite, parts: readonly CatPart[]): Sprite {
  const rows = base.map((row) => [...row]);
  for (const part of parts) {
    part.rows.forEach((row, j) => {
      [...row].forEach((pixel, i) => {
        if (pixel !== ' ') rows[part.y + j][part.x + i] = pixel;
      });
    });
  }
  return rows.map((row) => row.join(''));
}

interface Heart {
  x: number;
  y: number;
  vx: number;
  life: number;
}

/**
 * The mascot: a grey tabby in a tuxedo, standing on two feet, drawn as pixel art with a big
 * head and a small body, like a character of a small online game (the sprite comes from
 * tools/make-cat.py). It blinks, wags its tail, changes with its mood and loves being petted.
 */
@Component({
  selector: 'app-pixel-cat',
  template: `
    <button
      type="button"
      class="pet"
      [class.still]="mood() === 'sleep'"
      [attr.aria-label]="label()"
      (click)="pet()"
    >
      <canvas #canvas aria-hidden="true"></canvas>
    </button>
  `,
  styles: `
    :host {
      display: block;
    }

    .pet {
      all: unset;
      cursor: pointer;
      display: block;
      width: 100%;
      animation: float 4.5s ease-in-out infinite;

      &.still {
        animation-duration: 9s;
      }

      &:focus-visible {
        outline: 2px solid var(--azure-hi);
        outline-offset: 6px;
      }
    }

    canvas {
      display: block;
      width: 100%;
      aspect-ratio: 56 / 64;
      image-rendering: pixelated;
      filter: drop-shadow(0 16px 26px rgba(0, 0, 0, 0.5));
    }

    @keyframes float {
      50% {
        transform: translateY(-10px);
      }
    }
  `,
})
export class PixelCat {
  /** Accessible name of the cat button. */
  readonly label = input.required<string>();
  readonly mood = input<CatMood>('idle');
  /** Emits the total number of pets after each one. */
  readonly petted = output<number>();

  private readonly state = inject(CatState);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);

  private ctx?: CanvasRenderingContext2D;
  private loop?: Loop;
  /** The cat in each pose, painted once and then copied to the canvas every frame. */
  private readonly poses = new Map<string, HTMLCanvasElement>();
  private tick = 0;
  private blink = 0;
  private look = 0;
  private hop = 0;
  private happy = 0;
  private hearts: Heart[] = [];

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      canvas.width = W;
      canvas.height = H;
      this.ctx = canvas.getContext('2d') ?? undefined;
      if (!this.ctx) return;

      onWindow(
        'pointermove',
        (e) => {
          const box = canvas.getBoundingClientRect();
          const dx = e.clientX - (box.left + box.width / 2);
          this.look = dx < -70 ? -1 : dx > 70 ? 1 : 0;
        },
        this.destroyRef,
      );
      this.loop = animate(canvas, () => this.draw(), this.destroyRef);
    });
  }

  pet(): void {
    this.hop = 12;
    this.happy = 120;
    for (let i = 0; i < 3; i++) {
      this.hearts.push({
        x: OX + 8 + Math.random() * 28,
        y: OY + 2 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 0.12,
        life: 46,
      });
    }
    this.petted.emit(this.state.pet());
    this.loop?.redraw();
  }

  /** Draws a sprite pixel by pixel. `color` paints every pixel in one colour. */
  private sprite(
    ctx: CanvasRenderingContext2D,
    rows: Sprite,
    x: number,
    y: number,
    color?: string,
  ): void {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        ctx.fillStyle = color ?? CAT.colors[row[i] as Key];
        ctx.fillRect(x + i, y + j, 1, 1);
      }
    });
  }

  /** The cat with its tail in one of three positions and, when `wave` is set, a raised paw. */
  private pose(tail: number, wave: number | null): HTMLCanvasElement {
    const key = `${tail}/${wave}`;
    let picture = this.poses.get(key);
    if (!picture) {
      const parts = [
        ...(tail > 0 ? [CAT.tails[tail - 1]] : []),
        ...(wave !== null ? [CAT.waves[wave]] : []),
      ];
      picture = document.createElement('canvas');
      picture.width = CAT.width;
      picture.height = CAT.height;
      this.sprite(picture.getContext('2d')!, withParts(CAT.base, parts), 0, 0);
      this.poses.set(key, picture);
    }
    return picture;
  }

  private draw(): void {
    const ctx = this.ctx!;
    const mood = this.happy > 0 ? 'idle' : this.mood();
    ctx.clearRect(0, 0, W, H);

    const lift = this.hop > 6 ? -3 : this.hop > 0 ? -1 : 0;
    const top = OY + lift;
    const shadow = this.hop > 0 ? 18 : 24;
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.fillRect(OX + CAT.width / 2 - shadow / 2, OY + CAT.height - 1, shadow, 1);

    const tailSpeed = this.happy > 0 ? 7 : mood === 'sleep' ? 60 : 16;
    const tail = TAIL_SEQUENCE[Math.floor(this.tick / tailSpeed) % TAIL_SEQUENCE.length];
    const wave = mood === 'wave' ? Math.floor(this.tick / 14) % CAT.waves.length : null;
    ctx.drawImage(this.pose(tail, wave), OX, top);

    if (this.state.hasHat()) this.sprite(ctx, CAT.hat.rows, OX + CAT.hat.x, top + CAT.hat.y);

    const eyes =
      this.happy > 0
        ? CAT.eyes.happy
        : mood === 'sleep' || this.blink > 0
          ? CAT.eyes.shut
          : CAT.eyes.open;
    const glance = mood === 'curious' ? [-1, 0, 1, 0][Math.floor(this.tick / 45) % 4] : this.look;
    const shift = this.happy > 0 || mood === 'sleep' ? 0 : glance;
    for (const x of CAT.eyeAt.x) this.sprite(ctx, eyes, OX + x + shift, top + CAT.eyeAt.y);

    if (mood === 'sleep') {
      const rise = Math.floor(this.tick / 20) % 4;
      ctx.globalAlpha = 1 - rise * 0.2;
      this.sprite(ctx, ZED, OX + 40 + rise, OY + 4 - rise * 3, CAT.colors.S);
      ctx.globalAlpha = 1;
    }
    if (mood === 'curious' && Math.floor(this.tick / 90) % 2 === 0) {
      this.sprite(ctx, QUESTION, OX + 43, OY - 2, AZURE);
    }

    this.hearts = this.hearts.filter((h) => h.life > 0);
    for (const h of this.hearts) {
      ctx.globalAlpha = Math.min(1, h.life / 14);
      this.sprite(ctx, HEART, Math.round(h.x), Math.round(h.y), CAT.colors.P);
      ctx.globalAlpha = 1;
      h.y -= 0.18;
      h.x += h.vx;
      h.life--;
    }

    if (this.blink > 0) this.blink--;
    else if (Math.random() < 0.007) this.blink = 9;
    if (this.hop > 0) this.hop--;
    if (this.happy > 0) this.happy--;
    this.tick++;
  }
}
