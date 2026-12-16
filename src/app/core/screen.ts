import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Sound } from './sound';

/** Which way the visitor goes: deeper into the menu ("on") or back out of it. */
export type Way = 'on' | 'back';

/** The parts of a project tile that travel to the project page: its icon and its name. */
const MORPH = ['icon', 'name'] as const;

/**
 * Screen changes, as a game menu makes them: a slanted azure bar sweeps across and the new
 * screen comes in behind it, left to right going on, right to left going back.
 * Used for page changes (router) and jumps between home sections (Nav.go); the picture
 * viewer has its own transitions. The styles are in _base.scss, under "screen change".
 */
@Injectable({ providedIn: 'root' })
export class Screen {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly sound = inject(Sound);
  private token = 0;

  /** Marks a view transition as a screen change in a direction, until it is over. */
  change(transition: ViewTransition, way: Way): void {
    const token = ++this.token;
    this.root.dataset['screen'] = way;
    this.sound.play('screen');
    const clear = () => {
      if (token === this.token) delete this.root.dataset['screen'];
    };
    transition.finished.then(clear, clear);
  }

  /**
   * The selected tile becomes the project page: its icon and name fly to the page's header
   * (marked with data-morph-target) while the screen changes. The names are set only for
   * this one transition, so they never clash with anything else on either page.
   */
  morph(transition: ViewTransition, project: string): void {
    const tile = this.root.querySelector<HTMLElement>(`a[data-project="${CSS.escape(project)}"]`);
    if (!tile) return;
    // Only morph from a card that is actually on screen (not e.g. via Ctrl+K from the hero).
    const box = tile.getBoundingClientRect();
    const view = this.root.ownerDocument.defaultView;
    if (!view || box.bottom <= 0 || box.top >= view.innerHeight) return;

    const named: HTMLElement[] = [];
    const name = (el: HTMLElement | null, part: string) => {
      if (!el) return;
      el.style.setProperty('view-transition-name', `morph-${part}`);
      named.push(el);
    };
    for (const part of MORPH) name(tile.querySelector(`[data-morph="${part}"]`), part);
    if (!named.length) return;

    let done = false;
    const clear = () => named.forEach((el) => el.style.removeProperty('view-transition-name'));
    const finish = () => {
      done = true;
      clear();
    };
    // the old page has been captured: its tile lets go of the names, the new header takes them
    transition.updateCallbackDone.then(() => {
      if (done) return;
      clear();
      named.length = 0;
      for (const part of MORPH) {
        name(this.root.querySelector<HTMLElement>(`[data-morph-target="${part}"]`), part);
      }
    }, finish);
    transition.finished.then(finish, finish);
  }
}
