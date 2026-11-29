import { DOCUMENT, Location } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { I18n } from './i18n';
import { prefersReducedMotion } from './motion';

export const SECTIONS = ['home', 'projects', 'about', 'contact'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Section navigation of the home page: which section is in view, and scrolling to one. */
@Injectable({ providedIn: 'root' })
export class Nav {
  private readonly doc = inject(DOCUMENT);
  private readonly location = inject(Location);
  private readonly i18n = inject(I18n);

  readonly active = signal<SectionId>('home');

  /** Real link target of a section, so links also work without JavaScript. */
  href(id: SectionId): string {
    return `${this.location.prepareExternalUrl(this.i18n.home())}#${id}`;
  }

  go(event: Event, id: SectionId): void {
    const target = this.doc.getElementById(id);
    if (!target) return; // not on the home page: let the link navigate
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  /** Called by the scroll spy. Keeps the #hash in step without adding history entries. */
  mark(id: SectionId): void {
    if (this.active() === id && this.doc.location.hash === `#${id}`) return;
    this.active.set(id);
    this.location.replaceState(`${this.i18n.home()}#${id}`, '', this.location.getState());
  }
}
