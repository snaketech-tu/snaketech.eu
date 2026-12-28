import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, Scroll } from '@angular/router';
import { onWindow } from './motion';
import { langOf, pageOf } from './paths';

/** What a page is made of: the place in it is held by the one of these being read. */
const LANDMARKS = 'h1, h2, h3, h4, p, li, dt, dd, summary, img';

/** How far down the screen the eye is expected, as a part of its height. */
const READING_LINE = 0.35;

/** Distance of an element from the top of the page. Ignores transforms (reveals, presses). */
function pageTop(element: HTMLElement): number {
  let top = 0;
  for (let el: Element | null = element; el instanceof HTMLElement; el = el.offsetParent) {
    top += el.offsetTop;
  }
  return top;
}

/**
 * Keeps the visitor's place where the router alone would lose it:
 * - on a reload and on the way back from another site,
 * - when the language changes,
 * - on the way back from a project to its card.
 * Back and forward inside the site and links to a #section are the router's own business.
 * Must be started in the browser.
 */
@Injectable({ providedIn: 'root' })
export class Place {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);

  /** The card a project was opened from, and how far down the screen it was. */
  private opened: { id: string; top: number } | null = null;
  /** What to do once the page being opened is there and the router has scrolled it. */
  private next: (() => void) | null = null;

  start(destroyRef: DestroyRef): void {
    // The router turns off the browser's own memory of scroll positions and keeps its own,
    // which ends with the page. So the browser gets its memory back just before it leaves.
    onWindow('pagehide', () => (history.scrollRestoration = 'auto'), destroyRef);
    onWindow(
      'pageshow',
      (event) => {
        if (event.persisted) history.scrollRestoration = 'manual';
      },
      destroyRef,
    );

    let restore: (() => void) | null = null;
    const events = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        restore = null;
        const [from, to] = [pageOf(this.router.url), pageOf(event.url)];
        if (from.kind === 'home' && to.kind === 'project' && to.id) this.remember(to.id);
        const translated =
          from.kind === to.kind &&
          from.id === to.id &&
          langOf(this.router.url) !== langOf(event.url);
        if (translated && event.navigationTrigger !== 'popstate') restore = this.hold();
      } else if (event instanceof NavigationEnd && restore) {
        this.next = restore;
        restore = null;
      } else if (event instanceof Scroll) {
        const next = this.next;
        this.next = null;
        if (next) next();
        else if (event.scrollBehavior === 'manual') this.scrollTo(0);
      }
    });
    destroyRef.onDestroy(() => events.unsubscribe());
  }

  /** Once the home page is open: on to the card of a project, where it was when it was left. */
  returnTo(project: string): void {
    this.next = () => {
      const card = this.doc.querySelector<HTMLElement>(
        `#projects a[data-project="${CSS.escape(project)}"]`,
      );
      if (!card) {
        this.doc.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
        this.focusSection('projects');
        return;
      }
      const room = innerHeight - card.offsetHeight;
      const known = this.opened?.id === project ? this.opened.top : null;
      // a card that was mostly off the screen, or a window that has changed: to the middle
      const fits = known !== null && known > -card.offsetHeight / 2 && known < innerHeight * 0.75;
      this.scrollTo(pageTop(card) - (fits ? known : room / 2));
      card.focus({ preventScroll: true });
    };
  }

  /** Once the home page is open: the keyboard goes on from this section. */
  arriveAt(section: string): void {
    this.next = () => this.focusSection(section);
  }

  /**
   * Moves the keyboard to a section, so Tab goes on from there and a screen reader reads its
   * heading. Scrolling is up to the caller.
   */
  focusSection(section: string): void {
    const heading = this.doc.getElementById(section)?.querySelector<HTMLElement>('h1, h2');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  private remember(project: string): void {
    const card = this.doc.querySelector<HTMLElement>(
      `#projects a[data-project="${CSS.escape(project)}"]`,
    );
    this.opened = card && { id: project, top: pageTop(card) - scrollY };
  }

  /**
   * Holds on to the text being read while the page's language changes: the texts differ in
   * length, so the same scroll position would show another part of the page.
   */
  private hold(): (() => void) | null {
    if (scrollY < 1) return null;
    const line = innerHeight * READING_LINE;
    const landmarks = () => [...this.doc.querySelectorAll<HTMLElement>(`main :is(${LANDMARKS})`)];
    const held = landmarks()
      .map((element, index) => ({ element, index, top: pageTop(element) - scrollY }))
      .filter(({ element }) => element.offsetParent)
      .sort((a, b) => Math.abs(a.top - line) - Math.abs(b.top - line));
    if (!held.length) return null;
    return () => {
      // the element itself where only its text changed, else the one that took its place
      const { element, index, top } = held[0];
      const now = element.isConnected ? element : landmarks()[index];
      if (now) this.scrollTo(pageTop(now) - top);
    };
  }

  private scrollTo(top: number): void {
    scrollTo({ top, behavior: 'instant' });
  }
}
