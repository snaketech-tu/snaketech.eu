import { DestroyRef } from '@angular/core';
import { prefersReducedMotion } from './motion';

/** Everything that reacts to a press: buttons, button-like links, FAQ questions, commands. */
export const PRESSABLE =
  'button, .btn, summary, [role="option"], a.soc, a.pcard, a.ri, a.mark, a.go, a.scroll, .lang a';

/** Main actions also get the wipe. */
const MAIN_ACTION = '.btn-primary';

/** An even pace with a soft start and end, so the bar can be seen crossing the button. */
const WIPE_EASE = 'cubic-bezier(0.45, 0.1, 0.4, 1)';

interface Held {
  el: HTMLElement;
  sunk: number;
  down: Animation;
}

/**
 * Click feedback for the whole site, in one place.
 *
 * - Whatever is pressed sinks a little, stays down while it is held and springs back when it
 *   is let go.
 * - Main actions (azure buttons) are crossed by a quick light bar.
 * - A tap on a touch screen or a key press plays the same thing in one go, after the click,
 *   so nothing flickers while a finger only scrolls the page.
 *
 * The animations run through the Web Animations API on top of an element's own styles, so
 * they work with every component's hover and selected states without touching their CSS.
 * With reduced motion nothing is animated. Must be called in the browser.
 */
export function pressFeedback(destroyRef: DestroyRef): void {
  if (typeof Element.prototype.animate !== 'function') return;

  let held: Held | null = null;
  let pointer = 'mouse';

  const pressable = (event: Event): HTMLElement | null => {
    if (prefersReducedMotion() || !(event.target instanceof Element)) return null;
    const el = event.target.closest<HTMLElement>(PRESSABLE);
    return el && !el.matches(':disabled, [aria-disabled="true"]') ? el : null;
  };

  // Sink by a few pixels whatever the size: a small icon moves visibly, a wide row or a big
  // picture does not lurch. `scale` is separate from `transform`, so slants, lifts and
  // selections stay as they are.
  const depth = (el: HTMLElement): number => {
    const size = Math.max(el.offsetWidth, el.offsetHeight, 1);
    return Math.min(0.99, Math.max(0.94, 1 - 6 / size));
  };

  // a small overshoot on the way back, in proportion to how far the element sank
  const over = (sunk: number): number => 1 + (1 - sunk) * 0.3;

  const wipe = (el: HTMLElement) => {
    if (!el.matches(MAIN_ACTION)) return;
    // the bar itself is the button's ::after, see .btn-primary in _base.scss
    el.animate(
      [
        { transform: 'translateX(-82%)', opacity: 1 },
        { transform: 'translateX(82%)', opacity: 1 },
      ],
      { duration: 480, easing: WIPE_EASE, pseudoElement: '::after' },
    );
  };

  const release = () => {
    if (!held) return;
    const { el, sunk, down } = held;
    held = null;
    const up = () => {
      el.animate([{ scale: sunk }, { scale: over(sunk), offset: 0.6 }, { scale: 1 }], {
        duration: 300,
        easing: 'ease-out',
      });
      down.cancel();
    };
    // a quick click still goes all the way down first
    if (down.playState === 'finished') up();
    else down.finished.then(up, () => undefined);
  };

  const onDown = (event: PointerEvent) => {
    pointer = event.pointerType;
    release();
    if (pointer === 'touch' || event.button !== 0) return;
    const el = pressable(event);
    if (!el) return;
    const sunk = depth(el);
    // it starts wherever the element is, also in the middle of a spring
    const now = getComputedStyle(el).scale;
    const down = el.animate([{ scale: now === 'none' ? 1 : now }, { scale: sunk }], {
      duration: 100,
      easing: 'ease-out',
      fill: 'forwards',
    });
    held = { el, sunk, down };
    wipe(el);
  };

  // taps and keys: the whole movement at once
  const onClick = (event: MouseEvent) => {
    if (pointer !== 'touch' && event.detail !== 0) return;
    const el = pressable(event);
    if (!el) return;
    const sunk = depth(el);
    el.animate(
      [
        { scale: 1 },
        { scale: sunk, offset: 0.3 },
        { scale: over(sunk), offset: 0.72 },
        { scale: 1 },
      ],
      { duration: 380, easing: 'ease-out' },
    );
    wipe(el);
  };

  const off: (() => void)[] = [];
  const listen = (target: EventTarget, type: string, handler: EventListener) => {
    target.addEventListener(type, handler, { passive: true });
    off.push(() => target.removeEventListener(type, handler));
  };

  listen(document, 'pointerdown', onDown as EventListener);
  listen(document, 'click', onClick as EventListener);
  // every way a press can end, also the ones without a pointerup
  for (const type of ['pointerup', 'pointercancel', 'dragstart', 'contextmenu'])
    listen(document, type, release);
  listen(window, 'blur', release);
  destroyRef.onDestroy(() => off.forEach((remove) => remove()));
}
