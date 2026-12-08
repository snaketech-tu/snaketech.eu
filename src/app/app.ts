import { Component, DestroyRef, afterNextRender, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { I18n } from './core/i18n';
import { pressFeedback } from './core/press';
import { findProject } from './core/projects';
import { Seo, pageTitle } from './core/seo';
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

  constructor() {
    const seo = inject(Seo);
    const router = inject(Router);

    // Head tags follow the page and the language.
    effect(() => {
      const t = this.i18n.t();
      const lang = this.i18n.lang();
      const page = this.i18n.page();
      const project = page.kind === 'project' ? findProject(page.id) : undefined;
      // A project is described by its short description; where that is brief, the text of
      // its page goes on, so a search result has something to show.
      const [title, description] = project
        ? [
            pageTitle(`${project.name} · ${project.tagline[lang]}`),
            [project.description[lang], ...(project.about?.[lang] ?? [])].join(' '),
          ]
        : page.kind === 'legal'
          ? [pageTitle(t.metaLegalTitle), t.metaLegal]
          : page.kind === 'privacy'
            ? [pageTitle(t.metaPrivacyTitle), t.metaPrivacy]
            : page.kind === 'home'
              ? [t.metaTitle, t.metaDescription]
              : [pageTitle(t.nfTitle), t.metaDescription];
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

    // First visit with a German browser: open the German version of the same page.
    // Prerendered pages do this earlier, in index.html; this covers pages without prerendering.
    afterNextRender(() => {
      const visitor = navigator.language?.toLowerCase() ?? '';
      const isBot = navigator.webdriver || /bot|crawl|spider|preview/i.test(navigator.userAgent);
      if (store.get('lang') || isBot || this.i18n.lang() !== 'en' || !visitor.startsWith('de'))
        return;
      store.set('lang', 'de');
      void router.navigateByUrl(this.i18n.alternate('de') + location.hash, { replaceUrl: true });
    });
  }
}
