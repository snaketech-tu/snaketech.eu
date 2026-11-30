import { Lang } from './texts';

/** The kinds of page the site has. Every kind exists in both languages. */
export type PageKind = 'home' | 'project' | 'legal' | 'privacy' | 'notFound';

export interface Page {
  kind: PageKind;
  /** Project id, for kind "project". */
  id?: string;
}

/** URL segments. They are the same in both languages; English lives at the root, German below /de. */
export const SEGMENTS = { project: 'projects', legal: 'legal-notice', privacy: 'privacy' } as const;

/** The German pages once had German segments. Old links are sent on to the German pages. */
export const OLD_SEGMENTS = {
  projekte: SEGMENTS.project,
  impressum: SEGMENTS.legal,
  datenschutz: SEGMENTS.privacy,
} as const;

export function langOf(url: string): Lang {
  const [first] = segmentsOf(url);
  return first === 'de' ? 'de' : 'en';
}

/** Router path of a page in a language, e.g. "/de/projects/kubri". */
export function pathFor(lang: Lang, page: Page): string {
  const root = lang === 'de' ? '/de' : '';
  const names = SEGMENTS;
  switch (page.kind) {
    case 'project':
      return `${root}/${names.project}/${page.id}`;
    case 'legal':
      return `${root}/${names.legal}`;
    case 'privacy':
      return `${root}/${names.privacy}`;
    default:
      return root || '/';
  }
}

/** The page a URL points at. */
export function pageOf(url: string): Page {
  const lang = langOf(url);
  const rest = segmentsOf(url).slice(lang === 'de' ? 1 : 0);
  const names = SEGMENTS;
  if (rest.length === 0) return { kind: 'home' };
  if (rest.length === 2 && rest[0] === names.project) return { kind: 'project', id: rest[1] };
  if (rest.length === 1 && rest[0] === names.legal) return { kind: 'legal' };
  if (rest.length === 1 && rest[0] === names.privacy) return { kind: 'privacy' };
  return { kind: 'notFound' };
}

function segmentsOf(url: string): string[] {
  return url
    .split(/[?#]/)[0]
    .split('/')
    .filter((segment) => segment.length > 0);
}
