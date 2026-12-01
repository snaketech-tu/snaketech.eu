import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Question } from './faq';
import { Page, pathFor } from './paths';
import { Project } from './projects';
import cardVersions from './share-cards.json';
import { SITE } from './site';
import { statsFor } from './stats';
import { Lang, TEXTS } from './texts';

export interface PageMeta {
  title: string;
  description: string;
  lang: Lang;
  page: Page;
  /** Set on a project page: adds what search engines should know about the project. */
  project?: Project;
}

const LOCALES: Record<Lang, string> = { de: 'de_DE', en: 'en_US' };
const OTHER: Record<Lang, Lang> = { de: 'en', en: 'de' };

/** Search results cut descriptions off at about this many characters. */
const DESCRIPTION_LENGTH = 160;

/** Topics for the "knows about" entry of the structured data. */
const KNOWS_ABOUT = [
  'Software Engineering',
  'Spring Framework',
  'Spring Boot',
  'Kubernetes',
  'Docker',
  'Rust',
];

const PERSON_ID = `${SITE.url}/#person`;
const WEBSITE_ID = `${SITE.url}/#website`;

/**
 * Head tags per page: title, description, canonical and language links, share preview,
 * and structured data (JSON-LD) that tells search engines who and what the page is about.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  update({ title, description, lang, page, project }: PageMeta): void {
    const url = pageUrl(pathFor(lang, page));
    const indexed = page.kind !== 'notFound';
    const summary = shorten(description);

    this.doc.documentElement.lang = lang;
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: summary });
    this.meta.updateTag({ name: 'author', content: SITE.brand });
    this.meta.updateTag({ name: 'robots', content: indexed ? 'index,follow' : 'noindex' });

    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.brand });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: summary });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:locale', content: LOCALES[lang] });
    this.meta.updateTag({ property: 'og:locale:alternate', content: LOCALES[OTHER[lang]] });
    // the share card: one per project and language, the home card everywhere else
    // (drawn by tools/make-share-cards.mjs)
    const card = project ? `share/${lang}/${project.id}.jpg` : 'share/home.jpg';
    this.meta.updateTag({ property: 'og:image', content: absolute(versioned(card)) });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({
      property: 'og:image:alt',
      content: project ? title : TEXTS[lang].metaTitle,
    });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });

    this.link('canonical', null, indexed ? url : null);
    this.link('alternate', 'en', indexed ? pageUrl(pathFor('en', page)) : null);
    this.link('alternate', 'de', indexed ? pageUrl(pathFor('de', page)) : null);
    this.link('alternate', 'x-default', indexed ? pageUrl(pathFor('en', page)) : null);

    this.structuredData(
      'page',
      indexed ? graph({ title, description: summary, lang, page, project }) : null,
    );
  }

  /**
   * Tells search engines about the questions and answers on a page. Called by the page that
   * shows them; null removes the entry again.
   */
  faq(questions: readonly Question[] | null, lang: Lang, page: Page): void {
    if (!questions?.length) {
      this.structuredData('faq', null);
      return;
    }
    const url = pageUrl(pathFor(lang, page));
    this.structuredData('faq', [
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        isPartOf: { '@id': `${url}#page` },
        mainEntity: questions.map(({ q, a }) => ({
          '@type': 'Question',
          name: q[lang],
          acceptedAnswer: { '@type': 'Answer', text: a[lang] },
        })),
      },
    ]);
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

  /** Writes one of the JSON-LD blocks in the head, or removes it. */
  private structuredData(kind: 'page' | 'faq', items: object[] | null): void {
    const selector = `script[type="application/ld+json"][data-kind="${kind}"]`;
    let el = this.doc.head.querySelector<HTMLScriptElement>(selector);
    if (!items) {
      el?.remove();
      return;
    }
    if (!el) {
      el = this.doc.createElement('script');
      el.setAttribute('type', 'application/ld+json');
      el.setAttribute('data-kind', kind);
      this.doc.head.appendChild(el);
    }
    // "<" is escaped so that no text can ever close the script element
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': items }).replace(
      /</g,
      '\\u003c',
    );
  }
}

/**
 * The page described with schema.org terms: the website and its owner on every page, the
 * profile on the home page, and the software plus a breadcrumb trail on a project page.
 */
function graph({ title, description, lang, page, project }: PageMeta): object[] {
  const t = TEXTS[lang];
  const url = pageUrl(pathFor(lang, page));
  const home = pageUrl(pathFor(lang, { kind: 'home' }));

  const website = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE.url}/`,
    name: SITE.brand,
    inLanguage: ['en', 'de'],
    publisher: { '@id': PERSON_ID },
  };
  const person = {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.brand,
    alternateName: SITE.githubUser,
    url: `${SITE.url}/`,
    jobTitle: SITE.role,
    email: SITE.email,
    description: shorten(t.metaDescription),
    sameAs: [SITE.github, SITE.kofi],
    knowsAbout: KNOWS_ABOUT,
  };
  const webPage = {
    '@type': page.kind === 'home' ? 'ProfilePage' : 'WebPage',
    '@id': `${url}#page`,
    url,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { '@id': WEBSITE_ID },
    ...(page.kind === 'home' ? { mainEntity: { '@id': PERSON_ID } } : {}),
  };
  if (page.kind !== 'project' || !project) return [website, person, webPage];

  const picture = project.gallery?.[0];
  const stats = statsFor(project.repo);
  // Something people can open or install is an application; the rest is a piece of work.
  const available = Boolean(project.download ?? project.website ?? project.demo);
  const software = {
    '@type': available ? 'SoftwareApplication' : 'CreativeWork',
    '@id': `${url}#project`,
    name: project.name,
    description,
    url: project.website ?? url,
    mainEntityOfPage: { '@id': `${url}#page` },
    inLanguage: lang,
    author: { '@id': PERSON_ID },
    ...(picture ? { image: absolute(picture.src), screenshot: absolute(picture.src) } : {}),
    ...(project.stack ? { keywords: project.stack.join(', ') } : {}),
    ...(project.repo ? { codeRepository: project.repo, sameAs: [project.repo] } : {}),
    ...(project.download ? { downloadUrl: project.download } : {}),
    ...(stats?.release ? { softwareVersion: stats.release } : {}),
    // open source and free of charge
    ...(project.download && project.status === 'open'
      ? { isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } }
      : {}),
  };
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumbs`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE.brand, item: home },
      { '@type': 'ListItem', position: 2, name: t.nProj, item: `${home}#projects` },
      { '@type': 'ListItem', position: 3, name: project.name, item: url },
    ],
  };
  return [
    website,
    person,
    { ...webPage, mainEntity: { '@id': `${url}#project` } },
    software,
    breadcrumbs,
  ];
}

/**
 * Keeps a description within what a search result shows: whole sentences as long as they
 * fit, otherwise whole words with "…".
 */
export function shorten(text: string, limit = DESCRIPTION_LENGTH): string {
  if (text.length <= limit) return text;
  let kept = '';
  for (const sentence of text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []) {
    if ((kept + sentence).trimEnd().length > limit) break;
    kept += sentence;
  }
  if (kept.trim()) return kept.trim();
  const cut = text.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/** Pages are served as folders by GitHub Pages, so their public address ends with a slash. */
function pageUrl(path: string): string {
  return SITE.url + (path.endsWith('/') ? path : `${path}/`);
}

/**
 * A share card with the fingerprint of its picture in the address. Chats and browsers keep
 * a card for a long time; a changed card has a new address, so they fetch it again.
 */
function versioned(card: string): string {
  const version = (cardVersions as Record<string, string>)[card];
  return version ? `${card}?v=${version}` : card;
}

/** Public address of a file below public/. */
function absolute(file: string): string {
  return `${SITE.url}/${file}`;
}
