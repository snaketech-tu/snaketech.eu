import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { store } from './store';

const ATTRIBUTE = 'data-bs-theme';
/** Browser chrome colour per design; matches --bg in the design tokens. */
const CHROME = { light: '#f2f3f5', dark: '#0d0f13' };

/**
 * Light or dark design. The page follows the system setting, also when that changes while
 * the page is open. A design picked with the switch wins and is kept in the browser.
 * Switching back to what the system says forgets the pick, so the page follows the system again.
 *
 * A small script in index.html applies the design before the first paint, so the page does
 * not flash; it reads the same stored value and the same system setting.
 */
@Injectable({ providedIn: 'root' })
export class Appearance {
  private readonly doc = inject(DOCUMENT);
  /** The system setting; absent on the server, where pages are prerendered light. */
  private readonly system = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');

  readonly dark = signal(this.doc.documentElement.getAttribute(ATTRIBUTE) === 'dark');

  constructor() {
    this.apply();
    this.system?.addEventListener('change', (setting) => {
      if (store.get('theme')) return;
      this.dark.set(setting.matches);
      this.apply();
    });
  }

  toggle(): void {
    this.dark.update((dark) => !dark);
    if (this.dark() === this.system?.matches) store.remove('theme');
    else store.set('theme', this.dark() ? 'dark' : 'light');
    this.apply();
  }

  private apply(): void {
    const mode = this.dark() ? 'dark' : 'light';
    const root = this.doc.documentElement;
    if (this.dark()) root.setAttribute(ATTRIBUTE, 'dark');
    else root.removeAttribute(ATTRIBUTE);
    this.doc.head.querySelector('meta[name="theme-color"]')?.setAttribute('content', CHROME[mode]);
    this.doc.head.querySelector('meta[name="color-scheme"]')?.setAttribute('content', mode);
  }
}
