import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CatState } from '../../core/cat-state';
import { I18n } from '../../core/i18n';
import { store } from '../../core/store';
import { AZURE } from '../../core/theme';

// Playing field in art pixels.
const W = 200;
const H = 120;
const CAT_W = 28;
const CAT_H = 34;
const GROUND = H - 4;
const CAT_Y = GROUND - CAT_H;
const LIVES = 3;
const RED = '#ff4d6a';

const FISH = ['..AAA..A', '.AAAAAAA', 'AAKAAAA.', '.AAAAAAA', '..AAA..A'];
const BUG = ['R.....R', '.RRRRR.', 'RRKRKRR', '.RRRRR.', 'RRRRRRR', '.RRRRR.', 'R.....R'];
const COLORS: Record<string, string> = { A: AZURE, K: '#05070a', R: RED };

const CAT_COLORS: Record<string, string> = {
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

// The small cat of this game. The mascot on the home page has its own, larger sprite
// (shared/cat-sprite.ts).
const CAT_SPRITE = {
  rows: ROWS,
  colors: CAT_COLORS,
  eyes: { open: EYE, shut: SHUT, happy: HAPPY },
};

interface Item {
  kind: 'fish' | 'bug';
  x: number;
  y: number;
  speed: number;
}

type Phase = 'ready' | 'playing' | 'over';

/**
 * Mini game for the 404 page: the cat catches falling fish and dodges bugs.
 * Three bugs end the game; the best score stays in the browser.
 */
@Component({
  selector: 'app-cat-game',
  template: `
    <div class="game" data-bs-theme="dark">
      <div class="hud lb">
        <span
          >{{ i18n.t().gameScore }} <b>{{ score() }}</b></span
        >
        <span
          >{{ i18n.t().gameBest }} <b>{{ best() }}</b></span
        >
        <span class="lives" role="img" [attr.aria-label]="i18n.t().gameLives + ': ' + lives()">
          @for (life of hearts; track life) {
            <i [class.lost]="life >= lives()"></i>
          }
        </span>
      </div>
      <div class="field">
        <canvas
          #canvas
          tabindex="0"
          role="application"
          [attr.aria-label]="i18n.t().gameLabel"
          (keydown)="onKey($event, true)"
          (keyup)="onKey($event, false)"
          (pointermove)="onPointer($event)"
          (pointerdown)="onPointer($event)"
        ></canvas>
        @if (phase() !== 'playing') {
          <div class="cover">
            @if (phase() === 'over') {
              <p class="over">{{ i18n.t().gameOver }}</p>
            }
            <button type="button" class="btn btn-primary btn-slant" (click)="start()">
              <span>{{ phase() === 'over' ? i18n.t().gameAgain : i18n.t().gameStart }}</span>
            </button>
          </div>
        }
      </div>
      <p class="how">{{ i18n.t().gameHow }}</p>
    </div>
  `,
  styles: `
    .game {
      background: #0a0b0d;
      border: 1px solid #0a0b0d;
      box-shadow: 14px 14px 0 var(--azure);
      padding: 12px 14px 14px;
      max-width: 640px;
    }

    .hud {
      display: flex;
      gap: 22px;
      align-items: center;
      color: var(--muted);
      font-size: 12px;

      b {
        color: var(--fg);
      }
    }

    .lives {
      margin-left: auto;
      display: flex;
      gap: 5px;

      i {
        width: 10px;
        height: 10px;
        background: #ff9fb8;
        transform: rotate(45deg);

        &.lost {
          background: var(--soft2);
        }
      }
    }

    .field {
      position: relative;
      margin-top: 10px;
      border: 1px solid var(--line);
      background:
        linear-gradient(var(--soft) 1px, transparent 1px) 0 0 / 100% 20%,
        linear-gradient(90deg, var(--soft) 1px, transparent 1px) 0 0 / 10% 100%;
    }

    canvas {
      display: block;
      width: 100%;
      aspect-ratio: 200 / 120;
      image-rendering: pixelated;
      touch-action: none;
      cursor: ew-resize;

      &:focus-visible {
        outline: 2px solid var(--azure-hi);
        outline-offset: 2px;
      }
    }

    .cover {
      position: absolute;
      inset: 0;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 14px;
      background: rgba(5, 7, 10, 0.55);
    }

    .over {
      margin: 0;
      font: 700 26px var(--font-label);
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #fff;
    }

    .how {
      margin: 12px 0 0;
      font-size: 14px;
      color: var(--text2);
    }
  `,
})
export class CatGame {
  protected readonly i18n = inject(I18n);
  protected readonly phase = signal<Phase>('ready');
  protected readonly score = signal(0);
  protected readonly lives = signal(LIVES);
  protected readonly best = signal(Number(store.get('fish')) || 0);
  protected readonly hearts = Array.from({ length: LIVES }, (_, i) => i);

  private readonly cat = inject(CatState);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private ctx?: CanvasRenderingContext2D;
  private frame = 0;
  private last = 0;
  private items: Item[] = [];
  private catX = (W - CAT_W) / 2;
  private targetX: number | null = null;
  private keys = { left: false, right: false };
  private sinceSpawn = 0;
  private elapsed = 0;
  private happy = 0;
  private hurt = 0;

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      canvas.width = W;
      canvas.height = H;
      this.ctx = canvas.getContext('2d') ?? undefined;
      this.draw();
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected start(): void {
    this.items = [];
    this.score.set(0);
    this.lives.set(LIVES);
    this.sinceSpawn = 0;
    this.elapsed = 0;
    this.happy = 0;
    this.hurt = 0;
    this.targetX = null;
    this.phase.set('playing');
    this.canvas().nativeElement.focus({ preventScroll: true });
    this.last = performance.now();
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame((now) => this.loop(now));
  }

  protected onKey(event: KeyboardEvent, down: boolean): void {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') this.keys.left = down;
    else if (key === 'arrowright' || key === 'd') this.keys.right = down;
    else if (down && (key === 'enter' || key === ' ') && this.phase() !== 'playing') this.start();
    else return;
    event.preventDefault();
    if (down) this.targetX = null;
  }

  protected onPointer(event: PointerEvent): void {
    const box = this.canvas().nativeElement.getBoundingClientRect();
    this.targetX = ((event.clientX - box.left) / box.width) * W - CAT_W / 2;
  }

  private loop(now: number): void {
    // one step is 1/60 s; long pauses (hidden tab) count as a single step
    const steps = Math.min((now - this.last) / (1000 / 60), 3);
    this.last = now;
    this.update(steps);
    this.draw();
    if (this.phase() === 'playing') this.frame = requestAnimationFrame((next) => this.loop(next));
  }

  private update(steps: number): void {
    this.elapsed += steps;
    // the game speeds up over the first minute
    const level = Math.min(this.elapsed / 3600, 1);

    if (this.keys.left) this.catX -= 2.4 * steps;
    if (this.keys.right) this.catX += 2.4 * steps;
    if (this.targetX !== null) {
      const gap = this.targetX - this.catX;
      this.catX += Math.sign(gap) * Math.min(Math.abs(gap), 3.2 * steps);
    }
    this.catX = Math.max(0, Math.min(W - CAT_W, this.catX));

    this.sinceSpawn += steps;
    if (this.sinceSpawn > 58 - 34 * level) {
      this.sinceSpawn = 0;
      const kind = Math.random() < 0.28 + 0.14 * level ? 'bug' : 'fish';
      this.items.push({
        kind,
        x: 4 + Math.random() * (W - 16),
        y: -8,
        speed: 0.55 + 0.75 * level + Math.random() * 0.25,
      });
    }

    for (const item of this.items) item.y += item.speed * steps;
    this.items = this.items.filter((item) => {
      if (item.y > GROUND) return false;
      const size = item.kind === 'fish' ? [8, 5] : [7, 7];
      const caught =
        item.x + size[0] > this.catX + 3 &&
        item.x < this.catX + CAT_W - 3 &&
        item.y + size[1] > CAT_Y + 2 &&
        item.y < CAT_Y + 16;
      if (!caught) return true;
      if (item.kind === 'fish') {
        this.score.update((n) => n + 1);
        this.happy = 24;
      } else {
        this.lives.update((n) => n - 1);
        this.hurt = 30;
        if (this.lives() <= 0) this.finish();
      }
      return false;
    });

    this.happy = Math.max(0, this.happy - steps);
    this.hurt = Math.max(0, this.hurt - steps);
  }

  private finish(): void {
    this.phase.set('over');
    if (this.score() > this.best()) {
      this.best.set(this.score());
      store.set('fish', String(this.score()));
    }
  }

  private sprite(rows: string[], x: number, y: number, colors: Record<string, string>): void {
    const ctx = this.ctx!;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        ctx.fillStyle = colors[row[i]];
        ctx.fillRect(x + i, y + j, 1, 1);
      }
    });
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(0, GROUND, W, 1);

    for (const item of this.items) {
      this.sprite(
        item.kind === 'fish' ? FISH : BUG,
        Math.round(item.x),
        Math.round(item.y),
        COLORS,
      );
    }

    const x = Math.round(this.catX);
    // blink while hurt
    if (this.hurt > 0 && Math.floor(this.hurt / 4) % 2 === 0) ctx.globalAlpha = 0.45;
    const y = CAT_Y - (this.happy > 12 ? 2 : 0);
    this.sprite(CAT_SPRITE.rows, x, y, CAT_SPRITE.colors);
    if (this.cat.hasHat()) {
      ctx.fillStyle = CAT_SPRITE.colors['K'];
      ctx.fillRect(x + 8, y - 7, 12, 9);
      ctx.fillRect(x + 6, y + 1, 16, 3);
      ctx.fillStyle = CAT_SPRITE.colors['T'];
      ctx.fillRect(x + 9, y - 6, 10, 7);
      ctx.fillRect(x + 7, y + 2, 14, 1);
      ctx.fillStyle = AZURE;
      ctx.fillRect(x + 9, y - 1, 10, 2);
    }
    const eyes =
      this.happy > 0
        ? CAT_SPRITE.eyes.happy
        : this.hurt > 0
          ? CAT_SPRITE.eyes.shut
          : CAT_SPRITE.eyes.open;
    for (const eyeX of [6, 18]) this.sprite(eyes, x + eyeX, y + 8, CAT_SPRITE.colors);
    ctx.globalAlpha = 1;
  }
}
