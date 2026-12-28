import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { I18n } from './i18n';
import { Nav, SECTIONS } from './nav';
import { Sound } from './sound';
import { store } from './store';

/** Where typing goes to a field, keys are the field's, not the menu's. */
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * Keyboard control of the whole site, the way a game menu is driven:
 * - 1 to 4 jump to the home sections (from any page),
 * - Esc goes back: from a project to its card, from any other page to the start,
 * - an arrow key in the projects section picks a tile on screen, the grid takes over from there.
 * Keys with Ctrl, Alt or Cmd, keys typed into a field and keys inside an open dialog (the
 * command palette, the picture viewer) are left alone. Must be started in the browser.
 *
 * The number keys can be turned off in the command palette: speech input and unsteady hands
 * can set off single keys by accident (WCAG 2.1.4). The choice is kept in the browser.
 */
@Injectable({ providedIn: 'root' })
export class Keys {
  private readonly doc = inject(DOCUMENT);
  private readonly nav = inject(Nav);
  private readonly i18n = inject(I18n);
  private readonly sound = inject(Sound);

  /** Whether 1 to 4 jump to the sections. Esc and the arrow keys always work. */
  readonly enabled = signal(store.get('keys') !== 'off');

  toggle(): void {
    const on = !this.enabled();
    this.enabled.set(on);
    if (on) store.remove('keys');
    else store.set('keys', 'off');
  }

  start(destroyRef: DestroyRef): void {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest(TYPING) || this.doc.querySelector('dialog[open]')) return;
      const page = this.i18n.page().kind;

      const section = SECTIONS[Number(event.key) - 1];
      if (section && !event.shiftKey && this.enabled()) {
        event.preventDefault();
        this.nav.go(null, section);
        return;
      }

      if (event.key === 'Escape' && page !== 'home') {
        event.preventDefault();
        this.sound.play('back');
        if (page === 'project') this.nav.back(null);
        else this.nav.go(null, 'home');
        return;
      }

      // in the projects section with focus outside the grid (including after clicking the
      // rail or CTA): the first horizontal arrow locks onto a tile the visitor is looking at
      const arrow = event.key === 'ArrowRight' || event.key === 'ArrowLeft';
      if (
        arrow &&
        !target?.closest('#projects .cards') &&
        page === 'home' &&
        this.nav.section() === 'projects'
      ) {
        const tile = this.tileInView();
        if (!tile) return;
        event.preventDefault();
        tile.focus();
      }
    };
    this.doc.addEventListener('keydown', onKey);
    destroyRef.onDestroy(() => this.doc.removeEventListener('keydown', onKey));
  }

  /** The first project tile that is fully on screen, else the one closest to the middle. */
  private tileInView(): HTMLElement | undefined {
    const tiles = [...this.doc.querySelectorAll<HTMLElement>('#projects .cards a')].map((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      const whole = top >= 0 && bottom <= innerHeight;
      return { el, whole, off: Math.abs((top + bottom - innerHeight) / 2) };
    });
    const whole = tiles.find((tile) => tile.whole);
    return (whole ?? tiles.sort((a, b) => a.off - b.off)[0])?.el;
  }
}
