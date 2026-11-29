import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { onWindow, prefersReducedMotion } from '../../core/motion';

const INTERACTIVE = 'a, button, [role="option"], input, canvas[tabindex]';

/**
 * A thin ring that trails the mouse and widens over anything clickable.
 * It is an accent only: the normal cursor stays, and touch screens never see it.
 */
@Component({
  selector: 'app-cursor',
  template: '',
  host: { 'aria-hidden': 'true' },
  styles: `
    :host {
      position: fixed;
      z-index: 90;
      left: 0;
      top: 0;
      width: 34px;
      height: 34px;
      margin: -17px 0 0 -17px;
      border: 1.5px solid var(--azure);
      border-radius: 50%;
      pointer-events: none;
      opacity: 0;
      scale: 0.6;
      transition:
        opacity 0.25s,
        scale 0.25s cubic-bezier(0.2, 0.8, 0.2, 1),
        background-color 0.25s;
      will-change: translate;
    }

    :host(.on) {
      opacity: 0.9;
      scale: 1;
    }

    :host(.on.over) {
      scale: 1.55;
      background: rgba(var(--bs-primary-rgb), 0.12);
    }

    :host(.on.down) {
      scale: 0.8;
    }
  `,
})
export class Cursor {
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (!fine || prefersReducedMotion()) return;

      let x = 0;
      let y = 0;
      let targetX = 0;
      let targetY = 0;
      let frame = 0;

      // eases towards the mouse; the loop stops once the ring has caught up
      const follow = () => {
        x += (targetX - x) * 0.22;
        y += (targetY - y) * 0.22;
        // `translate`, not `transform`: it is applied before `scale`, so growing the ring
        // does not move it
        host.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        const settled = Math.abs(targetX - x) < 0.2 && Math.abs(targetY - y) < 0.2;
        frame = settled ? 0 : requestAnimationFrame(follow);
      };

      onWindow(
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse') return;
          targetX = e.clientX;
          targetY = e.clientY;
          if (!host.classList.contains('on')) {
            // first sighting: start under the mouse instead of flying in from the corner
            x = targetX;
            y = targetY;
            host.classList.add('on');
          }
          host.classList.toggle('over', !!(e.target as Element | null)?.closest?.(INTERACTIVE));
          frame ||= requestAnimationFrame(follow);
        },
        destroyRef,
      );
      onWindow('pointerdown', () => host.classList.add('down'), destroyRef);
      onWindow('pointerup', () => host.classList.remove('down'), destroyRef);
      const leave = () => host.classList.remove('on');
      document.documentElement.addEventListener('pointerleave', leave);
      destroyRef.onDestroy(() => {
        document.documentElement.removeEventListener('pointerleave', leave);
        cancelAnimationFrame(frame);
      });
    });
  }
}
