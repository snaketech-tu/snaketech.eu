import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { I18n } from './i18n';
import { Nav, SECTIONS } from './nav';
import { Sound } from './sound';

/** Where typing goes to a field, keys are the field's, not the menu's. */
const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * Keyboard control of the whole site, the way a game menu is driven:
 * - 1 to 4 jump to the home sections (from any page),
 * - Esc goes back: from a project to the grid, from any other page to the start,
 * - an arrow key in the projects section picks the first tile, the grid takes over from there.
 * Keys with Ctrl, Alt or Cmd, keys typed into a field and keys inside an open dialog (the
 * command palette, the picture viewer) are left alone. Must be started in the browser.
 */
@Injectable({ providedIn: 'root' })
export class Keys {
  private readonly doc = inject(DOCUMENT);
  private readonly nav = inject(Nav);
  private readonly i18n = inject(I18n);
  private readonly sound = inject(Sound);

  start(destroyRef: DestroyRef): void {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = event.target as Element;
      if (target.closest?.(TYPING) || this.doc.querySelector('dialog[open]')) return;
      const page = this.i18n.page().kind;

      const section = SECTIONS[Number(event.key) - 1];
      if (section && !event.shiftKey) {
        event.preventDefault();
        this.nav.go(null, section);
        return;
      }

      if (event.key === 'Escape' && page !== 'home') {
        event.preventDefault();
        this.sound.play('back');
        this.nav.go(null, page === 'project' ? 'projects' : 'home');
        return;
      }

      // nothing focused yet in the projects section: the first arrow selects the first tile
      const idle = target === this.doc.body || target.matches?.('main');
      const arrow = event.key === 'ArrowRight' || event.key === 'ArrowLeft';
      if (arrow && idle && page === 'home' && this.nav.section() === 'projects') {
        const first = this.doc.querySelector<HTMLElement>('#projects .cards a');
        if (!first) return;
        event.preventDefault();
        first.focus();
      }
    };
    this.doc.addEventListener('keydown', onKey);
    destroyRef.onDestroy(() => this.doc.removeEventListener('keydown', onKey));
  }
}
