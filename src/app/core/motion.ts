import { DestroyRef } from '@angular/core';

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Sizes a canvas backing store to its CSS box, capped at 2x for performance. */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

/**
 * Adds a window listener that is removed when the owner is destroyed.
 * Pointer and scroll listeners are passive; key listeners may call preventDefault.
 */
export function onWindow<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  destroyRef: DestroyRef,
): void {
  addEventListener(type, handler, { passive: !type.startsWith('key') });
  destroyRef.onDestroy(() => removeEventListener(type, handler));
}

export interface Loop {
  /** Draws a single frame now, e.g. after a state change while animation is off. */
  redraw(): void;
}

/**
 * Runs `draw` once per animation frame while `element` is on screen.
 * With reduced motion it draws a single still frame instead.
 * Must be called in the browser (e.g. from afterNextRender).
 */
export function animate(element: Element, draw: () => void, destroyRef: DestroyRef): Loop {
  const still = prefersReducedMotion();
  let frame = 0;
  let visible = false;

  const tick = () => {
    draw();
    frame = visible && !still ? requestAnimationFrame(tick) : 0;
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame && !still) frame = requestAnimationFrame(tick);
  });
  observer.observe(element);
  draw();

  destroyRef.onDestroy(() => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    visible = false;
  });

  return { redraw: draw };
}
