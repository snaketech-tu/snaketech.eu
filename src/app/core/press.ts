import { DestroyRef } from '@angular/core';
import { prefersReducedMotion } from './motion';

/** Everything that reacts to a press: buttons, button-like links and the FAQ questions. */
const PRESSABLE = 'button, .btn, summary, a.soc, a.th, a.ri';

/** Main actions also get the wipe. */
const MAIN_ACTION = '.btn-primary';

/** An even pace with a soft start and end, so the bar can be seen crossing the button. */
const WIPE_EASE = 'cubic-bezier(0.45, 0.1, 0.4, 1)';

/**
 * Click feedback for the whole site, in one place.
 *
 * - Whatever is pressed sinks a little and springs back.
 * - Glass and ghost surfaces get slightly lighter for a moment.
 * - Main actions (azure buttons) are crossed by a quick light bar.
 *
 * The animations run through the Web Animations API on top of an element's own styles, so
 * they work with every component's hover and selected states without touching their CSS.
 * With reduced motion nothing is animated. Must be called in the browser.
 */
export function pressFeedback(destroyRef: DestroyRef): void {
  if (prefersReducedMotion() || typeof Element.prototype.animate !== 'function') return;

  const onPress = (event: PointerEvent) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const el = event.target.closest<HTMLElement>(PRESSABLE);
    if (!el || el.matches(':disabled')) return;

    // Sink by a few pixels whatever the size: a small icon moves visibly, a big picture
    // does not lurch.
    const size = Math.max(el.offsetWidth, el.offsetHeight, 1);
    const sunk = Math.min(0.985, Math.max(0.94, 1 - 5 / size));
    // `scale` is separate from `transform`, so slants, lifts and selections stay as they are
    el.animate(
      [{ scale: 1 }, { scale: sunk, offset: 0.3 }, { scale: 1.008, offset: 0.72 }, { scale: 1 }],
      { duration: 380, easing: 'ease-out' },
    );

    if (el.matches(MAIN_ACTION)) {
      // the bar itself is the button's ::after, see .btn-primary in _base.scss
      el.animate(
        [
          { transform: 'translateX(-130%)', opacity: 1 },
          { transform: 'translateX(130%)', opacity: 1 },
        ],
        { duration: 560, easing: WIPE_EASE, pseudoElement: '::after' },
      );
    } else if (getComputedStyle(el).filter === 'none') {
      el.animate(
        [
          { filter: 'brightness(1)' },
          { filter: 'brightness(1.14)', offset: 0.3 },
          { filter: 'brightness(1)' },
        ],
        { duration: 380, easing: 'ease-out' },
      );
    }
  };

  document.addEventListener('pointerdown', onPress, { passive: true });
  destroyRef.onDestroy(() => document.removeEventListener('pointerdown', onPress));
}
