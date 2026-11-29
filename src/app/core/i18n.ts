import { Location } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Lang, TEXTS } from './texts';

/** German lives at "/", English at "/en". */
export function langOf(url: string): Lang {
  const path = url.split(/[?#]/)[0].replace(/^\/+/, '');
  return path === 'en' || path.startsWith('en/') ? 'en' : 'de';
}

/** The language follows the URL, so every language has its own prerendered page. */
@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly router = inject(Router);

  readonly lang = signal<Lang>(langOf(inject(Location).path()));
  readonly t = computed(() => TEXTS[this.lang()]);
  /** Router path of the home page in the current language. */
  readonly home = computed(() => (this.lang() === 'en' ? '/en' : '/'));

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => this.lang.set(langOf(e.urlAfterRedirects)));
  }
}
