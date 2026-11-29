import { Lang } from './texts';

/** open: public with code link. locked: code is private. soon: still in progress. */
export type ProjectStatus = 'open' | 'locked' | 'soon';

/** Animated art behind the screenshot; the only visual while a project has no screenshot. */
export type KeyArt = 'rings' | 'bars' | 'cubes' | 'wave' | 'nodes';

/** work: built in the day job. side: built in free time. */
export type ProjectContext = 'work' | 'side';

export interface Screenshot {
  /** Path below public/, relative so it works with any base href. */
  src: string;
  width: number;
  height: number;
  alt: Record<Lang, string>;
}

export interface Project {
  id: string;
  name: string;
  /** Large hatched word behind the selector. */
  ghost: string;
  art: KeyArt;
  status: ProjectStatus;
  context: ProjectContext;
  repo?: string;
  website?: string;
  stack?: readonly string[];
  screenshot?: Screenshot;
  /** Short description. Without it a placeholder text is shown. */
  description?: Record<Lang, string>;
}

export const PROJECTS: readonly Project[] = [
  {
    id: 'chronos',
    name: 'Chronos',
    ghost: 'CHRONOS',
    art: 'rings',
    status: 'locked',
    context: 'side',
    website: 'https://chronosapp.eu',
    screenshot: {
      src: 'projects/chronos.webp',
      width: 1440,
      height: 1080,
      alt: {
        de: 'Startseite von Chronos mit einer Beispielseite für Auftragsanfragen und einem Board',
        en: 'The Chronos landing page with an example commission page and board',
      },
    },
    description: {
      de: 'Für Künstler, die Aufträge annehmen, und alle Freelancer mit Kunden. Eine Seite, auf der Kunden anfragen, den Fortschritt verfolgen und direkt bezahlen. Dahinter halten Board und Timer jedes Werk und jede Stunde in Ordnung.',
      en: 'For artists who take commissions and every freelancer with clients. One page where clients request, follow the progress and pay directly. Behind it, a board and a timer keep every piece and every hour in order.',
    },
  },
  {
    id: 'hdrshot',
    name: 'Hdrshot',
    ghost: 'HDRSHOT',
    art: 'bars',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/hdrshot',
    website: 'https://snaketech-tu.github.io/hdrshot/',
    stack: ['Rust'],
    screenshot: {
      src: 'projects/hdrshot.webp',
      width: 560,
      height: 640,
      alt: {
        de: 'Die Desktop-App hdrshot nach dem Konvertieren mehrerer Screenshots',
        en: 'The hdrshot desktop app after converting a batch of screenshots',
      },
    },
    description: {
      de: 'HDR-Bildwerkzeug. Konvertiert und skaliert HDR-Screenshots und HDR-Bilder.',
      en: 'HDR image tool. Converts and resizes HDR screenshots and images.',
    },
  },
  {
    id: 'kubri',
    name: 'Kubri',
    ghost: 'KUBRI',
    art: 'cubes',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/kubri',
    stack: ['Rust', 'Tauri', 'Svelte'],
    screenshot: {
      src: 'projects/kubri.webp',
      width: 1440,
      height: 900,
      alt: {
        de: 'Kubri zeigt die Pods eines Namespace mit CPU und Speicher im Verhältnis zu ihren Requests',
        en: 'Kubri listing the pods of a namespace, with CPU and memory against their requests',
      },
    },
    description: {
      de: 'Eine schnelle, hübsche und einfache Kubernetes-Oberfläche für Desktop und Browser, mit allen Funktionen von k9s.',
      en: 'A fast, pretty and simple Kubernetes GUI for desktop and browser, with every k9s feature.',
    },
  },
  {
    id: 'immersive-chat',
    name: 'Immersive Chat',
    ghost: 'IMMERSIVE',
    art: 'wave',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/immersive-chat',
    stack: ['Rust', 'Tauri'],
    description: {
      de: 'Der Chat von Twitch, YouTube und Kick als durchsichtiges Overlay direkt über dem Spiel. Nur du siehst es, und per Hotkey antwortest du, ohne das Spiel zu verlassen.',
      en: 'Twitch, YouTube and Kick chat as a see-through overlay right on top of your game. Only you can see it, and a hotkey lets you reply without leaving the game.',
    },
  },
  {
    id: 'b2b-shop',
    name: 'B2B Shop',
    ghost: 'B2B SHOP',
    art: 'nodes',
    status: 'locked',
    context: 'work',
    stack: ['Spring Framework', 'Kubernetes', 'Docker'],
    description: {
      de: 'Mein Job: ein B2B-Shop auf Basis des Spring Framework, betrieben mit Kubernetes und Docker. Der Code gehört meinem Arbeitgeber und bleibt privat.',
      en: 'My day job: a B2B shop built on the Spring Framework and run with Kubernetes and Docker. The code belongs to my employer and stays private.',
    },
  },
];
