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
import { CAT } from '../../shared/cat-sprite';
import { Sprite, drawSprite, spriteCanvas } from '../../shared/sprites';

// Playing field in art pixels.
const W = 300;
const H = 180;
const CAT_W = CAT.width;
const CAT_H = CAT.height;
const GROUND = H - 6;
const CAT_Y = GROUND - CAT_H;
// The cat catches with its head: these rows of the sprite, without the ear tips.
const CATCH_TOP = 4;
const CATCH_BOTTOM = 28;
const LIVES = 3;

const FISH: Sprite = [
  '...AAAAA...A',
  '.AAaaAAAA.AA',
  'AAKAAAAAAAAA',
  'AAAAAAAAAAA.',
  'AANNAAAAAAAA',
  '.AANNNAAA.AA',
  '...AAAAA...A',
];
const BUG: Sprite = [
  'R.........R',
  '.R.RRRRR.R.',
  '..RRRRRRR..',
  'RRRKKRKKRRR',
  '..RRRRRRR..',
  'RRRRdRdRRRR',
  '..RRRRRRR..',
  '.RRRRRRRRR.',
  '.R.RRRRR.R.',
  'R.........R',
];
const COLORS: Record<string, string> = {
  A: CAT.colors.A,
  a: CAT.colors.a,
  N: CAT.colors.N,
  K: '#05070a',
  R: '#ff4d6a',
  d: '#c9304b',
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
      aspect-ratio: 300 / 180;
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
  /** The cat without its eyes, painted once. */
  private body?: HTMLCanvasElement;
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
      this.body = spriteCanvas(CAT.base, CAT.colors);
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

    if (this.keys.left) this.catX -= 3.6 * steps;
    if (this.keys.right) this.catX += 3.6 * steps;
    if (this.targetX !== null) {
      const gap = this.targetX - this.catX;
      this.catX += Math.sign(gap) * Math.min(Math.abs(gap), 4.8 * steps);
    }
    this.catX = Math.max(0, Math.min(W - CAT_W, this.catX));

    this.sinceSpawn += steps;
    if (this.sinceSpawn > 58 - 34 * level) {
      this.sinceSpawn = 0;
      const kind = Math.random() < 0.28 + 0.14 * level ? 'bug' : 'fish';
      this.items.push({
        kind,
        x: 6 + Math.random() * (W - 24),
        y: -12,
        speed: 0.8 + 1.1 * level + Math.random() * 0.4,
      });
    }

    for (const item of this.items) item.y += item.speed * steps;
    this.items = this.items.filter((item) => {
      if (item.y > GROUND) return false;
      const sprite = item.kind === 'fish' ? FISH : BUG;
      const caught =
        item.x + sprite[0].length > this.catX + 6 &&
        item.x < this.catX + CAT_W - 6 &&
        item.y + sprite.length > CAT_Y + CATCH_TOP &&
        item.y < CAT_Y + CATCH_BOTTOM;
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

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx || !this.body) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(0, GROUND, W, 1);

    for (const item of this.items) {
      const sprite = item.kind === 'fish' ? FISH : BUG;
      drawSprite(ctx, sprite, Math.round(item.x), Math.round(item.y), COLORS);
    }

    const x = Math.round(this.catX);
    // blink while hurt
    if (this.hurt > 0 && Math.floor(this.hurt / 4) % 2 === 0) ctx.globalAlpha = 0.45;
    const y = CAT_Y - (this.happy > 12 ? 3 : 0);
    ctx.drawImage(this.body, x, y);
    if (this.cat.hasHat()) {
      drawSprite(ctx, CAT.hat.rows, x + CAT.hat.x, y + CAT.hat.y, CAT.colors);
    }
    const eyes = this.happy > 0 ? CAT.eyes.happy : this.hurt > 0 ? CAT.eyes.shut : CAT.eyes.open;
    for (const eyeX of CAT.eyeAt.x) drawSprite(ctx, eyes, x + eyeX, y + CAT.eyeAt.y, CAT.colors);
    ctx.globalAlpha = 1;
  }
}
