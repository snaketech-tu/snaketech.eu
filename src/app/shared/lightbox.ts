import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { I18n } from '../core/i18n';
import { prefersReducedMotion } from '../core/motion';
import type { Screenshot } from '../core/projects';

/** What the viewer is doing; the styles pick the movement by it (see _base.scss). */
type Move = 'open' | 'next' | 'previous' | 'close';

/**
 * Ties a thumbnail on the page and the open picture together: the browser treats the two
 * as one thing and moves it from one place to the other.
 */
const SHARED_NAME = 'viewer-shot';

/**
 * Full-screen viewer for a set of screenshots.
 *
 * - Every picture is an element of its own, lying on its small version. So a picture is
 *   there at once, sharpens when the full size has arrived, and never shows the one before.
 * - Opening, stepping and closing run as view transitions: the picture grows out of the
 *   thumbnail it was opened from and returns to it, and steps slide in from their side.
 *   Browsers without view transitions, and visitors who asked for reduced motion, get the
 *   same viewer without the movement.
 *
 * Open it with `show(index, thumbnail)`. Thumbnails carry `data-shot` with the picture's
 * `src`, so the viewer finds the one to return to.
 */
@Component({
  selector: 'app-lightbox',
  template: `
    <!-- A click beside the picture closes the viewer. From the keyboard, Esc does. -->
    <!-- eslint-disable-next-line @angular-eslint/template/interactive-supports-focus -->
    <dialog
      #dialog
      [attr.aria-label]="i18n.t().screenshots"
      (cancel)="onCancel($event)"
      (close)="opened.set(false)"
      (click)="onClick($event)"
      (keydown)="onKey($event)"
    >
      @if (opened() && shot(); as shot) {
        <div class="stage">
          <!-- one element per picture: an <img> that only gets a new src would keep
               showing the old picture until the new one has loaded -->
          @for (picture of [shot]; track picture.src) {
            <figure
              class="shot"
              [style.--w]="picture.width"
              [style.--h]="picture.height"
              [style.background-image]="picture.small ? 'url(' + picture.small + ')' : null"
            >
              <img
                [src]="picture.src"
                [width]="picture.width"
                [height]="picture.height"
                [alt]="picture.alt[i18n.lang()]"
                fetchpriority="high"
              />
            </figure>
          }
        </div>

        <div class="bar">
          <!-- the same words as the picture's alt text, so they are not read out twice -->
          <p class="caption" aria-hidden="true">{{ shot.alt[i18n.lang()] }}</p>
          <div class="ctl lb">
            @if (shots().length > 1) {
              <button type="button" class="rb" [attr.aria-label]="i18n.t().back" (click)="step(-1)">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
              </button>
              <span class="count">{{ index() + 1 }} / {{ shots().length }}</span>
              <button type="button" class="rb" [attr.aria-label]="i18n.t().next" (click)="step(1)">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
              </button>
            }
            <button type="button" class="btn btn-primary btn-slant" (click)="close()">
              <span>{{ i18n.t().close }}</span>
            </button>
          </div>
        </div>
      }
    </dialog>
  `,
  styles: `
    dialog {
      position: fixed;
      inset: 0;
      width: 100vw;
      max-width: none;
      height: 100vh;
      height: 100dvh;
      max-height: none;
      margin: 0;
      border: 0;
      padding: clamp(16px, 3vw, 36px);
      background: transparent;
      color: #f4f5f7;
      overflow: hidden;

      &[open] {
        display: grid;
        grid-template-rows: minmax(0, 1fr) auto;
        gap: 18px;
      }

      &::backdrop {
        background: rgba(5, 7, 10, 0.88);
        -webkit-backdrop-filter: blur(6px);
        backdrop-filter: blur(6px);
      }
    }

    // The room the picture may fill. Its size is known to the picture (cqw, cqh), and it
    // stays the same from picture to picture, so the buttons below never move.
    .stage {
      container-type: size;
      display: grid;
      place-items: center;
      min-height: 0;
      padding: 8px;
    }

    // as large as the stage allows, never larger than the picture itself
    .shot {
      position: relative;
      margin: 0;
      width: min(100%, var(--w) * 1px);
      width: min(100cqw, 100cqh * var(--w) / var(--h), var(--w) * 1px);
      aspect-ratio: var(--w) / var(--h);
      background: #0a0b0d center / 100% 100% no-repeat;
      box-shadow:
        0 0 0 1px rgba(255, 255, 255, 0.1),
        0 40px 80px -30px #000;
      view-transition-name: viewer-shot;

      img {
        display: block;
        width: 100%;
        height: 100%;
      }

      // azure marks at the four corners
      &::after {
        --mark: linear-gradient(var(--azure), var(--azure));

        content: '';
        position: absolute;
        inset: -8px;
        pointer-events: none;
        background:
          var(--mark) left top / 22px 2px,
          var(--mark) left top / 2px 22px,
          var(--mark) right top / 22px 2px,
          var(--mark) right top / 2px 22px,
          var(--mark) left bottom / 22px 2px,
          var(--mark) left bottom / 2px 22px,
          var(--mark) right bottom / 22px 2px,
          var(--mark) right bottom / 2px 22px;
        background-repeat: no-repeat;
      }
    }

    // the buttons sit on the bottom line, so a longer caption grows upwards
    .bar {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px 28px;
    }

    .caption {
      margin: 0;
      max-width: 70ch;
      font-size: 14px;
      color: #c8cbd2;
    }

    .ctl {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-left: auto;
    }

    .count {
      min-width: 5ch;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }

    .rb {
      all: unset;
      cursor: pointer;
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #fff;
      color: #0c0d10;
      transition: background 0.2s;

      &:hover {
        background: var(--azure);
      }

      &:focus-visible {
        outline: 2px solid #fff;
        outline-offset: 3px;
      }

      svg {
        width: 14px;
        height: 14px;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.6;
      }
    }

    @media (max-width: 767.98px) {
      .bar {
        flex-direction: column;
        align-items: stretch;
      }

      .ctl {
        justify-content: space-between;
        margin-left: 0;
      }
    }
  `,
})
export class Lightbox {
  readonly shots = input.required<readonly Screenshot[]>();

  protected readonly i18n = inject(I18n);
  protected readonly opened = signal(false);
  protected readonly index = signal(0);
  protected readonly shot = computed(() => this.shots().at(this.index()));

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly changes = inject(ChangeDetectorRef);
  /** Counts the moves, so a move that was overtaken does not tidy up after the newer one. */
  private moves = 0;

  /** Opens the picture at `index`. It grows out of `from`, the thumbnail that was clicked. */
  show(index: number, from?: HTMLElement): void {
    if (this.opened()) return;
    from?.style.setProperty('view-transition-name', SHARED_NAME);
    void this.move('open', () => {
      from?.style.removeProperty('view-transition-name');
      this.index.set(index);
      this.opened.set(true);
      this.changes.detectChanges();
      this.dialog().nativeElement.showModal();
    });
    this.fetchNeighbours(index);
  }

  protected step(by: 1 | -1): void {
    const count = this.shots().length;
    const index = (this.index() + by + count) % count;
    void this.move(by > 0 ? 'next' : 'previous', () => {
      this.index.set(index);
      this.changes.detectChanges();
    });
    this.fetchNeighbours(index);
  }

  /** Closes the viewer. The picture returns to its thumbnail when that is on screen. */
  protected close(): void {
    const thumbnail = this.thumbnailOnScreen();
    void this.move('close', () => {
      this.dialog().nativeElement.close();
      this.opened.set(false);
      this.changes.detectChanges();
      thumbnail?.style.setProperty('view-transition-name', SHARED_NAME);
    }).then(() => thumbnail?.style.removeProperty('view-transition-name'));
  }

  /** Esc: close the same way as the button does, with the movement. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onClick(event: MouseEvent): void {
    if (!(event.target as Element).closest('.shot, .bar')) this.close();
  }

  protected onKey(event: KeyboardEvent): void {
    if (this.shots().length < 2) return;
    if (event.key === 'ArrowRight') this.step(1);
    if (event.key === 'ArrowLeft') this.step(-1);
  }

  /**
   * Changes what is shown as a view transition, which animates from the old picture of the
   * page to the new one. Without view transitions or with reduced motion, it just changes.
   * Resolves when the movement has ended.
   */
  private move(kind: Move, change: () => void): Promise<void> {
    if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
      change();
      return Promise.resolve();
    }
    const root = document.documentElement;
    const move = ++this.moves;
    root.dataset['viewer'] = kind;
    const clear = () => {
      if (move === this.moves) delete root.dataset['viewer'];
    };
    return document.startViewTransition(change).finished.then(clear, clear);
  }

  /** Fetches the pictures next to the one at `index`, so a step shows them sharp at once. */
  private fetchNeighbours(index: number): void {
    const shots = this.shots();
    for (const by of [1, -1]) {
      const neighbour = shots.at((index + by) % shots.length);
      if (neighbour) new Image().src = neighbour.src;
    }
  }

  private thumbnailOnScreen(): HTMLElement | undefined {
    const src = this.shot()?.src;
    return [...document.querySelectorAll<HTMLElement>('[data-shot]')].find((thumbnail) => {
      const box = thumbnail.getBoundingClientRect();
      return thumbnail.dataset['shot'] === src && box.bottom > 0 && box.top < innerHeight;
    });
  }
}
