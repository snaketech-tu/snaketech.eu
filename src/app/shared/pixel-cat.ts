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

/** idle: looks at the mouse. curious: looks around. sleep: eyes shut. wave: waves a paw. */
export type CatMood = 'idle' | 'curious' | 'sleep' | 'wave';

// Canvas size in art pixels, and where the body sits inside it. The space above is for the hat.
const W = 38;
const H = 44;
const OX = 3;
const OY = 9;

const COLORS: Record<string, string> = {
  K: '#262b3b', // outline
  G: '#9aa1b0', // grey fur
  D: '#5f6778', // tabby stripes
  W: '#f5f7fb', // muzzle, shirt, paws
  P: '#ff9fb8', // ears, nose, hearts
  B: '#e89bb0', // blush
  A: AZURE, // bow tie
  N: '#0c7fe0', // bow tie knot
  T: '#16181f', // tuxedo
  L: '#4a5062', // lapel
  S: '#b9bfcc', // shirt buttons
  E: '#7fe3a0', // eyes
};

// Left half of the cat; every row is mirrored to make the full sprite.
const HALF = [
  '...KK.........',
  '..KGGK........',
  '..KGPGK.......',
  '..KGPPGKKKKKKK',
  '..KGPPGGGGDGGD',
  '.KGGGGGGGGDGGD',
  '.KGGGGGGGGGGGD',
  'KGGDGGGGGGGGGG',
  'KGGGGGGGGGGGGG',
  'KDDGGGGGGGGGGG',
  'KGGGGGGGGGGGGG',
  'KDDGGGGGGGGGGG',
  'KGGGGGGGGGGWWW',
  '.KGBBGGGGGWWWP',
  '.KGBBGGGGGWWKW',
  '..KGGGGGGGWWWK',
  '...KKGGGGGGWWW',
  '.....KTTTWWAAW',
  '....KTTTTLWAAN',
  '...KTTTTTLWAAW',
  '...KTTKTTTLWWW',
  '...KTTKTTTLWWS',
  '...KTTKTTTTLWW',
  '...KTTKTTTTLWS',
  '...KTTKTTTTTLW',
  '...KGGKTTTTTTT',
  '...KWWKTTTTTTT',
  '....KKKTTTTTTT',
  '......KTTTTTTK',
  '......KTTTTTK.',
  '......KTTTTTK.',
  '.....KGGGGGGK.',
  '.....KWWWWWWK.',
  '.....KKKKKKKK.',
];
const ROWS = HALF.map((row) => row + [...row].reverse().join(''));

const EYE = ['.KK.', 'KWKK', 'KKKK', 'KEEK', '.KK.'];
const SHUT = ['....', '....', 'KKKK', '....', '....'];
const HAPPY = ['....', '.KK.', 'K..K', '....', '....'];

/** The sprite, for other places that draw the cat (the game on the 404 page). */
export const CAT_SPRITE = {
  rows: ROWS,
  colors: COLORS,
  eyes: { open: EYE, shut: SHUT, happy: HAPPY },
};

type Point = [number, number];

const TAIL: Point[][] = [
  [
    [23, 27],
    [25, 27],
    [27, 26],
    [28, 24],
    [28, 22],
    [27, 20],
  ],
  [
    [23, 27],
    [25, 27],
    [27, 26],
    [28, 24],
    [29, 22],
    [29, 20],
  ],
  [
    [23, 27],
    [25, 27],
    [27, 26],
    [29, 24],
    [30, 22],
    [31, 20],
  ],
];
const TAIL_SEQUENCE = [0, 1, 2, 1];

// The arm on the side away from the tail, raised next to the cheek, in two positions.
// The last point is the paw.
const WAVE: Point[][] = [
  [
    [3, 18],
    [1, 16],
    [0, 14],
    [0, 12],
  ],
  [
    [3, 18],
    [1, 17],
    [-1, 15],
    [-2, 13],
  ],
];

const HEART: Point[] = [
  [0, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [1, 2],
];
const ZED: Point[] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [2, 1],
  [1, 2],
  [0, 3],
  [1, 3],
  [2, 3],
  [3, 3],
];
const QUESTION: Point[] = [
  [0, 0],
  [1, 0],
  [2, 1],
  [1, 2],
  [1, 4],
];

interface Heart {
  x: number;
  y: number;
  vx: number;
  life: number;
}

/**
 * The mascot: a grey tabby in a tuxedo, standing on two feet, drawn as pixel art.
 * It blinks, wags its tail, changes with its mood and loves being petted.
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
      aspect-ratio: 38 / 44;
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
        x: OX + 6 + Math.random() * 14,
        y: OY + 1 + Math.random() * 3,
        vx: (Math.random() - 0.5) * 0.08,
        life: 46,
      });
    }
    this.petted.emit(this.state.pet());
    this.loop?.redraw();
  }

  private rect(x: number, y: number, w: number, h: number, color: string): void {
    const ctx = this.ctx!;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  private glyph(points: Point[], x: number, y: number, color: string): void {
    points.forEach(([a, b]) => this.rect(x + a, y + b, 1, 1, color));
  }

  /** A limb made of 2x2 blocks with an outline, like the tail. */
  private limb(points: Point[], lift: number, fill: (index: number) => string): void {
    points.forEach(([x, y]) => this.rect(OX + x - 1, OY + y - 1 + lift, 4, 4, COLORS['K']));
    points.forEach(([x, y], i) => this.rect(OX + x, OY + y + lift, 2, 2, fill(i)));
  }

  private draw(): void {
    const ctx = this.ctx!;
    const mood = this.happy > 0 ? 'idle' : this.mood();
    ctx.clearRect(0, 0, W, H);

    const lift = this.hop > 6 ? -2 : this.hop > 0 ? -1 : 0;
    const shadow = this.hop > 0 ? 12 : 16;
    this.rect(OX + 14 - shadow / 2, OY + 34, shadow, 1, 'rgba(0,0,0,.3)');

    const tailSpeed = this.happy > 0 ? 7 : mood === 'sleep' ? 60 : 16;
    const tail = TAIL[TAIL_SEQUENCE[Math.floor(this.tick / tailSpeed) % 4]];
    this.limb(tail, lift, (i) => (i % 2 ? COLORS['D'] : COLORS['G']));

    ROWS.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '.') this.rect(OX + x, OY + y + lift, 1, 1, COLORS[row[x]]);
      }
    });

    if (mood === 'wave') {
      // swap the hanging arm for a raised one
      ctx.clearRect(OX + 3, OY + 20 + lift, 3, 8);
      const arm = WAVE[Math.floor(this.tick / 14) % 2];
      this.limb(arm, lift, (i) => (i === arm.length - 1 ? COLORS['W'] : COLORS['T']));
    }

    if (this.state.hasHat()) {
      this.rect(OX + 8, OY - 7 + lift, 12, 9, COLORS['K']);
      this.rect(OX + 9, OY - 6 + lift, 10, 7, COLORS['T']);
      this.rect(OX + 9, OY - 1 + lift, 10, 2, COLORS['A']);
      this.rect(OX + 6, OY + 1 + lift, 16, 3, COLORS['K']);
      this.rect(OX + 7, OY + 2 + lift, 14, 1, COLORS['T']);
    }

    const eyes = this.happy > 0 ? HAPPY : mood === 'sleep' || this.blink > 0 ? SHUT : EYE;
    const glance = mood === 'curious' ? [-1, 0, 1, 0][Math.floor(this.tick / 45) % 4] : this.look;
    const shift = this.happy > 0 || mood === 'sleep' ? 0 : glance;
    for (const eyeX of [6, 18]) {
      eyes.forEach((row, j) => {
        for (let i = 0; i < 4; i++) {
          if (row[i] !== '.')
            this.rect(OX + eyeX + i + shift, OY + 8 + j + lift, 1, 1, COLORS[row[i]]);
        }
      });
    }

    if (mood === 'sleep') {
      const rise = Math.floor(this.tick / 20) % 4;
      ctx.globalAlpha = 1 - rise * 0.2;
      this.glyph(ZED, OX + 27 + rise, OY + 3 - rise * 2, COLORS['S']);
      ctx.globalAlpha = 1;
    }
    if (mood === 'curious' && Math.floor(this.tick / 90) % 2 === 0) {
      this.glyph(QUESTION, OX + 28, OY + 1, AZURE);
    }

    this.hearts = this.hearts.filter((h) => h.life > 0);
    for (const h of this.hearts) {
      ctx.globalAlpha = Math.min(1, h.life / 14);
      this.glyph(HEART, Math.round(h.x), Math.round(h.y), COLORS['P']);
      ctx.globalAlpha = 1;
      h.y -= 0.12;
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
