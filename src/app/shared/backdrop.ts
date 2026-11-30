import { Component, input } from '@angular/core';

/**
 * Background of a long page, in the manner of a game menu: slanted slabs, a large outlined
 * word and small shapes that fade in and out, each on its own rhythm (.breathe in
 * _base.scss). It stays in view while the page scrolls over it.
 *
 * Everything is CSS: every shape is its own element, so a fade only touches that element.
 * With reduced motion the shapes simply stand still. Put it directly inside a positioned
 * block that does not scroll by itself (`overflow: clip`, not `hidden`).
 */
@Component({
  selector: 'app-backdrop',
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="pin">
      <svg class="slabs" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice">
        <polygon points="800,-40 1170,-40 800,800 430,800" fill-opacity=".03" />
        <polygon points="1240,-40 1310,-40 940,800 870,800" fill-opacity=".026" />
      </svg>

      <!-- wide bands that come and go behind everything -->
      <i class="band b1 breathe" style="--t: 31s; --d: -7s"></i>
      <i class="band b2 breathe" style="--t: 37s; --d: -24s"></i>
      <i class="band line breathe" style="--t: 23s; --d: -15s"></i>

      @if (word(); as word) {
        <span class="word">{{ word }}</span>
      }

      <svg class="piece diamond breathe" style="--t: 27s; --d: -10s" viewBox="0 0 440 440">
        <polygon
          points="220,14 426,220 220,426 14,220"
          fill="currentColor"
          fill-opacity=".02"
          stroke="currentColor"
          stroke-opacity=".2"
        />
        <polygon
          points="220,70 370,220 220,370 70,220"
          fill="none"
          class="az-stroke"
          stroke-opacity=".5"
          stroke-dasharray="2 9"
        />
      </svg>

      <svg class="piece corner breathe" style="--t: 19s; --d: -3s" viewBox="0 0 104 52">
        <polygon points="52,0 104,0 104,52" class="az-fill" />
        <polygon points="0,0 38,0 38,38" fill="none" stroke="currentColor" stroke-opacity=".3" />
      </svg>

      <svg class="piece hatch breathe" style="--t: 17s; --d: -12s" viewBox="0 0 220 60">
        <defs>
          <pattern
            id="bd-hatch"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-60)"
          >
            <rect width="5" height="14" class="az-fill" />
          </pattern>
        </defs>
        <polygon points="40,0 220,0 180,60 0,60" fill="url(#bd-hatch)" opacity=".24" />
      </svg>

      <div class="piece grid breathe" style="--t: 23s; --d: -18s">
        @if (label(); as label) {
          <span class="tiny">{{ label }}</span>
        }
        <svg viewBox="0 0 50 114">
          <defs>
            <pattern id="bd-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="2" height="2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="50" height="114" fill="url(#bd-dots)" opacity=".35" />
        </svg>
      </div>

      @for (cross of crosses; track $index) {
        <svg class="piece cross breathe" [style]="cross" viewBox="0 0 20 20">
          <path d="M10 0v20M0 10h20" stroke="currentColor" stroke-opacity=".45" />
        </svg>
      }
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      color: var(--fg);
    }

    // one screen tall and held in place while the page moves
    .pin {
      position: sticky;
      top: 0;
      height: 100vh;
      height: 100svh;
      overflow: hidden;
    }

    .slabs {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      fill: currentColor;
    }

    // slanted like the slabs
    .band {
      position: absolute;
      top: -10%;
      bottom: -10%;
      transform: skewX(-23.8deg);

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: currentColor;
        opacity: 0.035;
      }
    }

    .b1 {
      left: 14%;
      width: 9%;
    }

    .b2 {
      left: 37%;
      width: 3.5%;
    }

    .line {
      left: 69%;
      width: 2px;
      color: var(--azure);

      &::before {
        opacity: 0.3;
      }
    }

    .word {
      position: absolute;
      right: -1.5%;
      bottom: -0.15em;
      font: 800 clamp(120px, 19vw, 290px) / 0.8 var(--font-display);
      letter-spacing: -0.03em;
      white-space: nowrap;
      color: transparent;
      -webkit-text-stroke: 1px var(--ghost);
      animation: drift 46s ease-in-out infinite alternate;
    }

    @keyframes drift {
      from {
        transform: translateX(-22px);
      }

      to {
        transform: translateX(22px);
      }
    }

    .piece {
      position: absolute;
      overflow: visible;
    }

    .diamond {
      right: -7vmin;
      top: 17%;
      width: clamp(250px, 48vmin, 540px);
    }

    .corner {
      right: 26px;
      top: 72%;
      width: 104px;
    }

    .hatch {
      right: 5%;
      bottom: 8%;
      width: 220px;
    }

    // dot grid with a line of small print, upright in the margin beside the text
    .grid {
      left: 24px;
      bottom: 40px;
      width: 50px;

      svg {
        display: block;
        margin-top: 14px;
      }
    }

    .tiny {
      display: block;
      writing-mode: vertical-rl;
      rotate: 180deg;
      font: 600 10px var(--font-label);
      letter-spacing: 0.24em;
      text-transform: uppercase;
      white-space: nowrap;
      color: var(--muted);
    }

    // the margin is too slim for the grid here
    @media (max-width: 1399.98px) {
      .grid {
        display: none;
      }

      .corner {
        right: 12px;
        width: 72px;
      }
    }

    .cross {
      width: 20px;
    }

    @media (max-width: 991.98px) {
      // a narrow screen keeps the slabs, the bands, the word and the plus signs; the rest
      // would only crowd the text
      .diamond,
      .corner,
      .hatch {
        display: none;
      }

      .word {
        right: auto;
        left: 4%;
        bottom: 0.55em;
      }
    }
  `,
})
export class Backdrop {
  /** The large outlined word, e.g. the project's name in capitals. */
  readonly word = input('');
  /** A small line of text above the dot grid. */
  readonly label = input('');

  /** Small plus signs: where each one sits and its own rhythm. */
  protected readonly crosses = [
    'left: 46%; top: 11%; --t: 13s; --d: -4s',
    'right: 4%; top: 43%; --t: 16s; --d: -11s',
    'left: 21%; bottom: 9%; --t: 21s; --d: -1s',
    'left: 61%; bottom: 27%; --t: 18s; --d: -8s',
  ];
}
