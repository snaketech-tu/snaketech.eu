import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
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
    const destroyRef = inject(DestroyRef);

    // Scroll spy: the section crossing the middle of the screen is the active one.
    afterNextRender(() => {
      const sections = [...host.nativeElement.querySelectorAll<HTMLElement>('section[id]')];
      this.revealOnScroll(sections, destroyRef);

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
   * The parts of a section marked with data-reveal slide in when the section is first seen.
   * Sections already on screen count as seen, so nothing that is visible ever hides.
   * A section that comes into view later also gets `arrive`: its own entrance (the projects
   * cascade) and its label decoding like a HUD readout.
   */
  private revealOnScroll(sections: HTMLElement[], destroyRef: DestroyRef): void {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    // The observer's first report says what is on screen right now, without the page having
    // to measure anything itself. Only after it are the unseen parts hidden.
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // (a section whose edge only touches the screen's edge reports as intersecting, with
          // nothing of it visible: that one has not been seen yet)
          const visible = started
            ? entry.intersectionRatio >= 0.3
            : entry.isIntersecting && entry.intersectionRatio > 0;
          if (!visible) continue;
          entry.target.classList.add('seen');
          if (started) {
            entry.target.classList.add('arrive');
            const label = entry.target.querySelector('.shead');
            if (label) decode(label);
          }
          observer.unobserve(entry.target);
        }
        if (!started) {
          started = true;
          root.classList.add('reveal');
        }
      },
      { threshold: [0, 0.3] },
    );
    sections.forEach((section) => observer.observe(section));
    destroyRef.onDestroy(() => {
      observer.disconnect();
      root.classList.remove('reveal');
    });
  }
}
