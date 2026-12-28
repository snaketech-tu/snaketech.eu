import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { Router, Scroll } from '@angular/router';
import { decode } from '../../core/decode';
import { prefersReducedMotion } from '../../core/motion';
import { Nav, SECTIONS, SectionId } from '../../core/nav';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { Hero } from './hero/hero';
import { Projects } from './projects/projects';

/** The one-page home: four full-screen sections, each tied to a #hash. */
@Component({
  selector: 'app-home',
  imports: [Hero, Projects, About, Contact],
  template: `
    <app-hero />
    <app-projects />
    <app-about />
    <app-contact />
  `,
})
export class HomePage {
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const nav = inject(Nav);
    const router = inject(Router);
    const destroyRef = inject(DestroyRef);

    // Scroll spy: the section crossing the middle of the screen is the active one.
    afterNextRender(() => {
      const sections = [...host.nativeElement.querySelectorAll<HTMLElement>('section[id]')];
      this.revealOnScroll(host.nativeElement, router, destroyRef);

      const spy = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = entry.target.id as SectionId;
            if (entry.isIntersecting && SECTIONS.includes(id)) nav.mark(id);
          }
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      sections.forEach((section) => spy.observe(section));
      destroyRef.onDestroy(() => spy.disconnect());
    });
  }

  /**
   * The parts marked with data-reveal slide in one by one as they come into view; `--n` is a
   * part's turn among those that come in together. What is on screen from the start, further
   * up than something already shown, or reached by a jump or the keyboard is simply there.
   */
  private revealOnScroll(host: HTMLElement, router: Router, destroyRef: DestroyRef): void {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const parts = [...host.querySelectorAll<HTMLElement>('[data-reveal]')];

    const show = (part: HTMLElement) => {
      part.classList.add('seen');
      observer.unobserve(part);
    };
    const hidden = (part: HTMLElement) => !part.classList.contains('seen');

    // The observer's first report says what is on screen right now, without the page having
    // to measure anything itself. Only after it are the unseen parts hidden.
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const coming = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target as HTMLElement)
          .filter(hidden);
        coming.forEach((part, turn) => {
          if (started) {
            part.style.setProperty('--n', String(turn));
            part.classList.add('arrive');
            // a section's label decodes like a HUD readout
            const label = part.querySelector('.shead');
            if (label) decode(label);
          }
          show(part);
        });
        const last = coming.at(-1);
        if (last) parts.slice(0, parts.indexOf(last)).filter(hidden).forEach(show);
        if (!started) {
          started = true;
          root.classList.add('reveal');
        }
      },
      // a little way in, so the movement is not lost at the very edge of the screen
      { rootMargin: '0px 0px -10% 0px' },
    );
    parts.forEach((part) => observer.observe(part));

    const jumped = router.events.subscribe((event) => {
      if (!(event instanceof Scroll)) return;
      // the router scrolls right after telling everyone
      queueMicrotask(() => {
        const above = (part: HTMLElement) => part.getBoundingClientRect().top < innerHeight;
        parts.filter(hidden).filter(above).forEach(show);
      });
    });
    const focused = (event: FocusEvent) => {
      const part = (event.target as Element).closest<HTMLElement>('[data-reveal]');
      if (part && hidden(part)) show(part);
    };
    host.addEventListener('focusin', focused);

    destroyRef.onDestroy(() => {
      observer.disconnect();
      jumped.unsubscribe();
      root.classList.remove('reveal');
    });
  }
}
