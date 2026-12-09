import { Component, input } from '@angular/core';

/**
 * Background of a long page, in the manner of a game menu: slanted slabs, a large outlined
 * word and small shapes that fade in and out, each on its own rhythm. It stays in view
 * while the page scrolls over it.
 *
 * Every shape is its own element and only its opacity changes, so the browser fades it
 * without laying out or repainting the page. Where a shape sits is in the styles below;
 * its rhythm is on the element (--t and --d, see .breathe in _base.scss). With reduced
 * motion the shapes stand still.
 *
 * Put it directly inside a block that is positioned, isolated and clips with
 * `overflow: clip`. With `overflow: hidden` it would scroll away with the page.
 */
@Component({
  selector: 'app-backdrop',
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="pin">
      <i class="slab s1"></i>
      <i class="slab s2"></i>
      <i class="slab s3 breathe" style="--t: 31s; --d: -7s"></i>
      <i class="slab s4 breathe" style="--t: 37s; --d: -24s"></i>
      <i class="slab line breathe" style="--t: 23s; --d: -15s"></i>

      <span class="ghostword word" [attr.data-text]="word()"></span>

      <svg class="diamond breathe" style="--t: 27s; --d: -10s" viewBox="0 0 440 440">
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

      <svg class="corner breathe" style="--t: 19s; --d: -3s" viewBox="0 0 104 52">
        <polygon points="52,0 104,0 104,52" class="az-fill" />
        <polygon points="0,0 38,0 38,38" fill="none" stroke="currentColor" stroke-opacity=".3" />
      </svg>

      <i class="hatch breathe" style="--t: 17s; --d: -12s"></i>

      <span class="grid breathe" style="--t: 23s; --d: -18s">
        <span class="print" [attr.data-text]="label()"></span>
        <i class="dots"></i>
      </span>

      <i class="plus p1 breathe" style="--t: 13s; --d: -4s"></i>
      <i class="plus p2 breathe" style="--t: 16s; --d: -11s"></i>
      <i class="plus p3 breathe" style="--t: 21s; --d: -1s"></i>
      <i class="plus p4 breathe" style="--t: 18s; --d: -8s"></i>
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      color: var(--fg);
      // middle of the empty margin beside the 1320px text column, less half a small shape
      // (the percentage is taken where it is used, of the width of .pin)
      --margin: max(12px, calc((100% - 1320px) / 4 - 12px));
    }

    // one screen tall and held in place while the page moves under it
    .pin {
      position: sticky;
      top: 0;
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
      contain: strict;

      > * {
        position: absolute;
      }
    }

    // Shapes that fade are drawn by a pseudo-element, which carries how faint they are:
    // the fade owns the opacity of the element itself.
    .slab,
    .hatch,
    .plus {
      &::before,
      &::after {
        position: absolute;
        inset: 0;
        background: currentColor;
      }
    }

    // ---- slanted slabs: two stay, two come and go, and a thin azure line ----
    .slab {
      top: -10%;
      bottom: -10%;
      transform: skewX(-24deg);

      &::before {
        content: '';
        opacity: 0.03;
      }
    }

    .s1 {
      left: 51%;
      width: 31%;
    }

    .s2 {
      left: 88%;
      width: 6%;
    }

    .s3 {
      left: 14%;
      width: 9%;
    }

    .s4 {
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

    // ---- the outlined word (.ghostword in _base.scss) ----
    .word {
      right: -1.5%;
      bottom: -0.15em;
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

    // ---- small shapes ----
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
      height: 60px;
      color: var(--azure);
      clip-path: polygon(40px 0, 100% 0, calc(100% - 40px) 100%, 0 100%);

      &::before {
        content: '';
        // stripes of 5px every 14px, with half a pixel of blur so their edges are smooth
        background: repeating-linear-gradient(
          30deg,
          transparent 0,
          currentColor 0.5px 5px,
          transparent 5.5px 14px
        );
        opacity: 0.24;
      }
    }

    // dot grid with a line of small print, upright in the margin beside the text
    .grid {
      left: var(--margin);
      bottom: 40px;
    }

    .print {
      display: block;
      writing-mode: vertical-rl;
      rotate: 180deg;
      font: 600 10px var(--font-label);
      letter-spacing: 0.24em;
      text-transform: uppercase;
      white-space: nowrap;
      color: var(--muted);

      &::before {
        content: attr(data-text);
      }
    }

    .dots {
      display: block;
      width: 50px;
      height: 114px;
      margin-top: 14px;
      background: radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0) 0 0 / 16px
        16px;
      opacity: 0.35;
    }

    // plus signs only in the outer margins, beside the text column and never on it
    .plus {
      width: 21px;
      height: 21px;

      &::before,
      &::after {
        content: '';
        opacity: 0.3;
      }

      &::before {
        inset: 0 10px;
      }

      &::after {
        inset: 10px 0;
      }
    }

    .p1 {
      left: var(--margin);
      top: 12%;
    }

    .p2 {
      right: var(--margin);
      top: 38%;
    }

    .p3 {
      left: var(--margin);
      top: 46%;
    }

    .p4 {
      right: var(--margin);
      bottom: 14%;
    }

    // ---- less room, fewer shapes ----
    // The margin beside the text column (container-xxl, 1320px wide) is too slim for the
    // grid and the plus signs here: they would sit on the text.
    @media (max-width: 1499.98px) {
      .grid,
      .plus {
        display: none;
      }
    }

    @media (max-width: 1399.98px) {
      .corner {
        right: 12px;
        width: 72px;
      }
    }

    // a narrow screen keeps the slabs and the word; the rest would only
    // crowd the text
    @media (max-width: 991.98px) {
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
  /** A line of small print beside the dot grid. */
  readonly label = input('');
}
