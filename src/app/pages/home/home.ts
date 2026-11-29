import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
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
   */
  private revealOnScroll(sections: HTMLElement[], destroyRef: DestroyRef): void {
    if (prefersReducedMotion()) return;
    const seen = (section: Element) => section.classList.add('seen');
    for (const section of sections) {
      const box = section.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0) seen(section);
    }
    const root = document.documentElement;
    root.classList.add('reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          seen(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.3 },
    );
    sections.forEach((section) => observer.observe(section));
    destroyRef.onDestroy(() => {
      observer.disconnect();
      root.classList.remove('reveal');
    });
  }
}
