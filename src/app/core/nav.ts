import { DOCUMENT, Location } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from './i18n';
import { prefersReducedMotion } from './motion';
import { Place } from './place';

export const SECTIONS = ['home', 'projects', 'about', 'contact'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Section navigation of the home page: which section is in view, and scrolling to one. */
@Injectable({ providedIn: 'root' })
export class Nav {
  private readonly doc = inject(DOCUMENT);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18n);
  private readonly place = inject(Place);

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

  /**
   * Goes to a section, and the keyboard with it; from another page it first goes to the
   * home page. A click that asks for a new tab or window is left to the browser.
   */
  go(event: MouseEvent | null, id: SectionId): void {
    if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) return;
    event?.preventDefault();
    const target = this.doc.getElementById(id);
    if (!target) {
      this.place.arriveAt(id);
      void this.router.navigate([this.i18n.home()], { fragment: id });
      return;
    }
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
    this.place.focusSection(id);
  }

  /** From a project page back to its card in the grid, where the visitor left it. */
  back(event: MouseEvent | null): void {
    const page = this.i18n.page();
    if (page.kind !== 'project' || !page.id) return this.go(event, 'projects');
    if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) return;
    event?.preventDefault();
    this.place.returnTo(page.id);
    void this.router.navigate([this.i18n.home()], { fragment: 'projects', scroll: 'manual' });
  }

  /** Called by the scroll spy. Keeps the #hash in step without adding history entries. */
  mark(id: SectionId): void {
    if (this.section() === id && this.doc.location.hash === `#${id}`) return;
    this.section.set(id);
    this.location.replaceState(`${this.i18n.home()}#${id}`, '', this.location.getState());
  }
}
