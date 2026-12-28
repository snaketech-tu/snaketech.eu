import {
  Component,
  DestroyRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { faqFor } from '../../core/faq';
import { I18n } from '../../core/i18n';
import { prefersReducedMotion } from '../../core/motion';
import { Nav } from '../../core/nav';
import { PROJECTS, findProject, windowRatio, windowTitle } from '../../core/projects';
import { System } from '../../core/release-files';
import { Seo } from '../../core/seo';
import { SITE } from '../../core/site';
import { filesFor, refreshRelease, statsFor } from '../../core/stats';
import { Backdrop } from '../../shared/backdrop';
import { KeyArtCanvas } from '../../shared/key-art';
import { Lightbox } from '../../shared/lightbox';
import { WindowFrame } from '../../shared/window-frame';

/** The site's address without the protocol, e.g. "snaketech.eu". */
const HOST = new URL(SITE.url).host;

/**
 * One project: what it is, what it does, links, a screenshot gallery and frequently asked
 * questions.
 */
@Component({
  selector: 'app-project',
  imports: [RouterLink, Backdrop, KeyArtCanvas, Lightbox, WindowFrame],
  templateUrl: './project.html',
  styleUrl: './project.scss',
})
export class ProjectPage {
  protected readonly i18n = inject(I18n);
  protected readonly nav = inject(Nav);

  protected readonly project = computed(() => findProject(this.i18n.page().id));
  protected readonly index = computed(() => PROJECTS.findIndex((p) => p.id === this.project()?.id));
  protected readonly previous = computed(
    () => PROJECTS[(this.index() - 1 + PROJECTS.length) % PROJECTS.length],
  );
  protected readonly next = computed(() => PROJECTS[(this.index() + 1) % PROJECTS.length]);
  /** The other projects, starting with the one after this. */
  protected readonly others = computed(() =>
    PROJECTS.map((_, i) => PROJECTS[(this.index() + 1 + i) % PROJECTS.length]).filter(
      (p) => p.id !== this.project()?.id,
    ),
  );
  /** Small print in the background, e.g. "snaketech.eu // Project 04 / 06". */
  protected readonly tag = computed(() =>
    this.project()
      ? `${HOST} // Project ${twoDigits(this.index() + 1)} / ${twoDigits(PROJECTS.length)}`
      : '',
  );
  protected readonly stats = computed(() => statsFor(this.project()?.repo));
  protected readonly files = computed(() => filesFor(this.project()?.repo));
  /** The visitor's system, known once the page runs in the browser. */
  private readonly system = signal<System | null>(null);
  /** The one file for the visitor's system; none when they have to choose, as with two for Mac. */
  protected readonly ownFile = computed(() => {
    const own = this.files().filter((file) => file.system === this.system());
    return own.length === 1 ? own[0] : null;
  });
  protected readonly gallery = computed(() => this.project()?.gallery ?? []);
  protected readonly title = computed(() => {
    const project = this.project();
    return project ? windowTitle(project) : '';
  });
  protected readonly ratio = computed(() => windowRatio(this.gallery()[0]));
  protected readonly faq = computed(() => {
    const project = this.project();
    return project ? faqFor(project) : [];
  });

  constructor() {
    afterNextRender(() => this.system.set(visitorSystem()));

    // The version number comes with the build; GitHub is asked for a newer one.
    afterRenderEffect(() => void refreshRelease(this.project()?.repo));

    // Search engines get the questions as structured data, in the language of the page.
    const seo = inject(Seo);
    effect(() => {
      const page = this.i18n.page();
      const lang = this.i18n.lang();
      seo.faq(page.kind === 'project' ? this.faq() : null, lang, page);
    });
    inject(DestroyRef).onDestroy(() => seo.faq(null, this.i18n.lang(), this.i18n.page()));
  }

  /** Slides that are still running, so a second click can turn one around. */
  private readonly sliding = new WeakMap<HTMLDetailsElement, Animation>();

  /**
   * Opens or closes an answer with a short slide. The browser would switch a <details>
   * element in one jump; here its height is animated and `open` changes at the right end.
   * With reduced motion (or without script) the browser's own behaviour stays.
   */
  protected toggle(event: Event): void {
    const summary = event.currentTarget as HTMLElement;
    const details = summary.parentElement as HTMLDetailsElement;
    if (prefersReducedMotion() || typeof details.animate !== 'function') return;
    event.preventDefault();

    const from = details.offsetHeight;
    this.sliding.get(details)?.cancel();
    const opening = !details.open || details.hasAttribute('data-closing');
    if (opening) {
      details.open = true;
      details.removeAttribute('data-closing');
    } else {
      // stays open while it slides shut; the attribute lets the styles react at once
      details.setAttribute('data-closing', '');
    }
    const border = details.offsetHeight - details.clientHeight;
    const to = opening ? details.offsetHeight : summary.offsetHeight + border;

    details.style.overflow = 'hidden';
    const slide = details.animate(
      { height: [`${from}px`, `${to}px`] },
      { duration: 320, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    );
    this.sliding.set(details, slide);
    slide.onfinish = () => {
      if (!opening) details.open = false;
      details.removeAttribute('data-closing');
      details.style.overflow = '';
      this.sliding.delete(details);
    };
  }

  protected format(value: number): string {
    return new Intl.NumberFormat(this.i18n.lang()).format(value);
  }
}

/** The desktop system the browser runs on; null on phones, tablets and anything unknown. */
function visitorSystem(): System | null {
  const agent = navigator.userAgent;
  if (/Windows NT/.test(agent)) return 'windows';
  // an iPad calls itself a Mac, but no Mac has a touch screen
  if (/Macintosh/.test(agent)) return navigator.maxTouchPoints > 1 ? null : 'mac';
  if (/Linux/.test(agent) && !/Android/.test(agent)) return 'linux';
  return null;
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
