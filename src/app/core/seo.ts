import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Page, pathFor } from './paths';
import { SITE } from './site';
import { Lang } from './texts';

export interface PageMeta {
  title: string;
  description: string;
  lang: Lang;
  page: Page;
}

const LOCALES: Record<Lang, string> = { de: 'de_DE', en: 'en_US' };

/** Head tags per page: title, description, canonical and language links, share preview. */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  update({ title, description, lang, page }: PageMeta): void {
    const url = pageUrl(pathFor(lang, page));
    this.doc.documentElement.lang = lang;
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({
      name: 'robots',
      content: page.kind === 'notFound' ? 'noindex' : 'index,follow',
    });

    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.brand });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:locale', content: LOCALES[lang] });
    this.meta.updateTag({ property: 'og:image', content: absolute('/og.jpg') });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });

    const indexed = page.kind !== 'notFound';
    this.link('canonical', null, indexed ? url : null);
    this.link('alternate', 'de', indexed ? pageUrl(pathFor('de', page)) : null);
    this.link('alternate', 'en', indexed ? pageUrl(pathFor('en', page)) : null);
    this.link('alternate', 'x-default', indexed ? pageUrl(pathFor('de', page)) : null);
  }

  /** Creates, updates or (with href null) removes a <link> in the head. */
  private link(rel: string, hreflang: string | null, href: string | null): void {
    const selector = `link[rel="${rel}"]${hreflang ? `[hreflang="${hreflang}"]` : ':not([hreflang])'}`;
    let el = this.doc.head.querySelector<HTMLLinkElement>(selector);
    if (!href) {
      el?.remove();
      return;
    }
    if (!el) {
      el = this.doc.createElement('link');
      el.setAttribute('rel', rel);
      if (hreflang) el.setAttribute('hreflang', hreflang);
      this.doc.head.appendChild(el);
    }
    el.setAttribute('href', href);
  }
}

/** Pages are served as folders by GitHub Pages, so their public address ends with a slash. */
function pageUrl(path: string): string {
  return SITE.url + (path.endsWith('/') ? path : `${path}/`);
}

function absolute(path: string): string {
  return SITE.url + path;
}
