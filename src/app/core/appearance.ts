import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { store } from './store';

const ATTRIBUTE = 'data-bs-theme';
/** Browser chrome colour per design; matches --bg in the design tokens. */
const CHROME = { light: '#f2f3f5', dark: '#0d0f13' };

/**
 * Light or dark design. The choice is kept in the browser; a small script in
 * index.html applies it before the first paint so the page does not flash.
 */
@Injectable({ providedIn: 'root' })
export class Appearance {
  private readonly doc = inject(DOCUMENT);

  readonly dark = signal(this.doc.documentElement.getAttribute(ATTRIBUTE) === 'dark');

  constructor() {
    this.apply();
  }

  toggle(): void {
    this.dark.update((dark) => !dark);
    store.set('theme', this.dark() ? 'dark' : 'light');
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
