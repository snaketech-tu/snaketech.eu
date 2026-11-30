import { Component, DestroyRef, afterNextRender, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { I18n } from './core/i18n';
import { pressFeedback } from './core/press';
import { findProject } from './core/projects';
import { Seo } from './core/seo';
import { SITE } from './core/site';
import { store } from './core/store';
import { Toast } from './core/toast';
import { Palette } from './layout/palette/palette';
import { Rail } from './layout/rail/rail';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Rail, Palette],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly i18n = inject(I18n);
  protected readonly toast = inject(Toast);
  protected readonly site = SITE;

  constructor() {
    const seo = inject(Seo);
    const router = inject(Router);

    // Head tags follow the page and the language.
    effect(() => {
      const t = this.i18n.t();
      const lang = this.i18n.lang();
      const page = this.i18n.page();
      const project = page.kind === 'project' ? findProject(page.id) : undefined;
      const [title, description] = project
        ? [`${project.name} · ${project.tagline[lang]} · ${SITE.brand}`, project.description[lang]]
        : page.kind === 'legal'
          ? [`${t.legalNotice} · ${SITE.brand}`, t.metaLegal]
          : page.kind === 'privacy'
            ? [`${t.privacy} · ${SITE.brand}`, t.metaPrivacy]
            : page.kind === 'home'
              ? [t.metaTitle, t.metaDescription]
              : [`${t.nfTitle} · ${SITE.brand}`, t.metaDescription];
      seo.update({
        title,
        description,
        lang,
        page: page.kind === 'project' && !project ? { kind: 'notFound' } : page,
        project,
      });
    });

    // Buttons sink a little when pressed; main actions get a quick light bar.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => pressFeedback(destroyRef));

    // First visit with a non-German browser: open the English version of the same page.
    // Prerendered pages do this earlier, in index.html; this covers pages without prerendering.
    afterNextRender(() => {
      const visitor = navigator.language?.toLowerCase() ?? 'de';
      const isBot = navigator.webdriver || /bot|crawl|spider|preview/i.test(navigator.userAgent);
      if (store.get('lang') || isBot || this.i18n.lang() !== 'de' || visitor.startsWith('de'))
        return;
      store.set('lang', 'en');
      void router.navigateByUrl(this.i18n.alternate('en') + location.hash, { replaceUrl: true });
    });
  }
}
