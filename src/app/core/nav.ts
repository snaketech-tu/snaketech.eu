import { DOCUMENT, Location } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from './i18n';
import { prefersReducedMotion } from './motion';
import { Screen } from './screen';

export const SECTIONS = ['home', 'projects', 'about', 'contact'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Section navigation of the home page: which section is in view, and scrolling to one. */
@Injectable({ providedIn: 'root' })
export class Nav {
  private readonly doc = inject(DOCUMENT);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18n);
  private readonly screen = inject(Screen);

  /** The home section in view. */
  readonly section = signal<SectionId>('home');

  /** The menu entry to highlight: the section in view, or "projects" on a project page. */
  readonly active = computed<SectionId | null>(() => {
    const kind = this.i18n.page().kind;
    return kind === 'home' ? this.section() : kind === 'project' ? 'projects' : null;
  });

  /** Real link target of a section, so links also work without JavaScript. */
  href(id: SectionId): string {
    return `${this.location.prepareExternalUrl(this.i18n.home())}#${id}`;
  }

  /** Goes to a section; from another page it first goes to the home page. */
  go(event: Event | null, id: SectionId): void {
    event?.preventDefault();
    const target = this.doc.getElementById(id);
    if (!target) {
      void this.router.navigate([this.i18n.home()], { fragment: id });
      return;
    }
    const still = prefersReducedMotion();
    if (still || this.section() === id || !('startViewTransition' in this.doc)) {
      target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    // The next screen comes in behind a sweeping bar: from the left for a section further
    // down, from the right for one further up (see Screen).
    const way = SECTIONS.indexOf(id) > SECTIONS.indexOf(this.section()) ? 'on' : 'back';
    const transition = this.doc.startViewTransition(() => {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      this.section.set(id);
    });
    this.screen.change(transition, way);
  }

  /** Called by the scroll spy. Keeps the #hash in step without adding history entries. */
  mark(id: SectionId): void {
    if (this.section() === id && this.doc.location.hash === `#${id}`) return;
    this.section.set(id);
    this.location.replaceState(`${this.i18n.home()}#${id}`, '', this.location.getState());
  }
}
