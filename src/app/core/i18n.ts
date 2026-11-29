import { Location } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Page, langOf, pageOf, pathFor } from './paths';
import { Lang, TEXTS } from './texts';

/** Language and current page both follow the URL, so every page is prerendered per language. */
@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly router = inject(Router);
  private readonly url = signal(inject(Location).path());

  readonly lang = computed<Lang>(() => langOf(this.url()));
  readonly page = computed<Page>(() => pageOf(this.url()), {
    equal: (a, b) => a.kind === b.kind && a.id === b.id,
  });
  readonly t = computed(() => TEXTS[this.lang()]);
  /** Router path of the home page in the current language. */
  readonly home = computed(() => pathFor(this.lang(), { kind: 'home' }));

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => this.url.set(e.urlAfterRedirects));
  }

  /** Router path of a page in the current language. */
  path(page: Page): string {
    return pathFor(this.lang(), page);
  }

  /** Router path of the current page in another language. */
  alternate(lang: Lang): string {
    return pathFor(lang, this.page());
  }
}
