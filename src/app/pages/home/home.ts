import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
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
      const spy = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = entry.target.id as SectionId;
            if (entry.isIntersecting && SECTIONS.includes(id)) nav.mark(id);
          }
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      host.nativeElement.querySelectorAll('section[id]').forEach((section) => spy.observe(section));
      destroyRef.onDestroy(() => spy.disconnect());
    });
  }
}
