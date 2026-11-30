import { Lang } from './texts';

/** open: public with code link. locked: code is private. soon: still in progress. */
export type ProjectStatus = 'open' | 'locked' | 'soon';

/** work: built in the day job. side: built in free time. */
export type ProjectContext = 'work' | 'side';

/** Animated art behind the screenshot; the only visual while a project has no screenshot. */
export type KeyArt = 'rings' | 'bars' | 'cubes' | 'wave' | 'nodes' | 'logs';

type Text = Record<Lang, string>;
type TextList = Record<Lang, readonly string[]>;

export interface Screenshot {
  /** Path below public/, relative so it works with any base href. */
  src: string;
  /** A 720px wide version of the same image, for small screens. */
  small?: string;
  width: number;
  height: number;
  alt: Text;
}

export interface Project {
  id: string;
  name: string;
  /** The project's own app icon, a file in public/projects/<project>/. Without one, its first letter is shown. */
  icon?: string;
  /** Large hatched word behind the selector. */
  ghost: string;
  /** Animated art behind the screenshot, see KeyArt. */
  art: KeyArt;
  status: ProjectStatus;
  context: ProjectContext;
  /** What it is in a few words. Shown in the browser title and in search results. */
  tagline: Text;
  /** One or two sentences for the selector. */
  description: Text;
  /** Longer paragraphs for the project page. */
  about?: TextList;
  /** Short feature list for the project page. */
  features?: TextList;
  repo?: string;
  website?: string;
  /** Set for web apps: the pictures then sit in a window titled with the site's address. */
  webApp?: boolean;
  demo?: string;
  /** Where to download the app: the page of its latest release, which lists every platform. */
  download?: string;
  stack?: readonly string[];
  /** Screenshots; the first one is shown in the selector. */
  gallery?: readonly Screenshot[];
}

/** Screenshots live in public/projects/<project>/<name>.webp, plus <name>-720.webp when `small`. */
function shot(
  path: string,
  width: number,
  height: number,
  small: boolean,
  de: string,
  en: string,
): Screenshot {
  return {
    src: `projects/${path}.webp`,
    small: small ? `projects/${path}-720.webp` : undefined,
    width,
    height,
    alt: { de, en },
  };
}

/**
 * A project as it is written down below. Only id, name, status, context, tagline and
 * description are needed; everything else is optional, and `ghost` and `art` are filled in.
 */
type ProjectEntry = Omit<Project, 'ghost' | 'art'> & Partial<Pick<Project, 'ghost' | 'art'>>;

/**
 * The projects, in the order of the selector.
 *
 * Adding one here is all it takes: it gets its page in both languages, a place in the
 * selector, the command palette and the sitemap, its data for search engines, questions and
 * answers (written from the entry by faqFor() in faq.ts unless faq.ts has its own) and a share
 * card (drawn by tools/make-share-cards.mjs on every deploy). Pictures go into
 * public/projects/<id>/.
 */
const ENTRIES: readonly ProjectEntry[] = [
  {
    id: 'chronos',
    icon: 'projects/chronos/icon.svg',
    name: 'Chronos',
    ghost: 'CHRONOS',
    art: 'rings',
    status: 'locked',
    context: 'side',
    website: 'https://chronosapp.eu',
    webApp: true,
    tagline: {
      de: 'Auftragsverwaltung für Künstler und Freelancer',
      en: 'Commission management for artists and freelancers',
    },
    description: {
      de: 'Für Künstler, die Aufträge annehmen, und alle Freelancer mit Kunden. Eine Seite, auf der Kunden anfragen, den Fortschritt verfolgen und direkt bezahlen. Dahinter halten Board und Timer jedes Werk und jede Stunde in Ordnung.',
      en: 'For artists who take commissions and every freelancer with clients. One page where clients request, follow the progress and pay directly. Behind it, a board and a timer keep every piece and every hour in order.',
    },
    about: {
      de: [
        'Chronos hält Tickets, Zeit und Kunden zusammen. Board, Kalender und Zeitliste sind drei Ansichten derselben Arbeit: Eine Änderung in einer Ansicht zeigt sich sofort in den anderen.',
        'Wer Aufträge annimmt, bekommt eine eigene Seite. Dort fragen Kunden an, sehen den Stand ihrer Arbeit und bezahlen direkt, ohne Gebühren.',
      ],
      en: [
        'Chronos keeps tickets, time and clients together. The board, the calendar and the time list are three views of the same work, so a change in one shows in the others.',
        'If you take commissions, you get your own page. Clients send requests there, see where their work is and pay you directly, with no fees.',
      ],
    },
    features: {
      de: [
        'Anfrageformular: Kunden beschreiben ihre Idee, wählen eine Leistung und hängen Referenzen an. Jede Anfrage landet als Ticket auf dem Board.',
        'Leistungen und Preise, dazu die Anzeige, ob Aufträge offen sind und wie viele Plätze frei sind.',
        'Angebote und Zahlungsanfragen mit den eigenen PayPal- oder Bankdaten. Das Geld geht direkt an dich.',
        'Timer: Start drücken und arbeiten. Danach zeigt Chronos, was gespeichert wurde und wie sich der Tag summiert.',
        'Eine Seite nur zum Lesen, auf der Kunden den Fortschritt sehen, ohne nachfragen zu müssen.',
        'In 17 Sprachen verfügbar.',
      ],
      en: [
        'Request form: clients describe their idea, pick a service and add references. Each request lands on the board as a ticket.',
        'Services and prices, plus whether commissions are open and how many slots are free.',
        'Quotes and payment requests with your own PayPal or bank details. The money goes straight to you.',
        'Timer: press play and work. Afterwards Chronos shows what was saved and how the day adds up.',
        'A read-only page where clients see the progress without having to ask.',
        'Available in 17 languages.',
      ],
    },
    gallery: [
      shot(
        'chronos/landing',
        1440,
        1080,
        true,
        'Startseite von Chronos mit einer Beispielseite für Auftragsanfragen und einem Board',
        'The Chronos landing page with an example commission page and board',
      ),
      shot(
        'chronos/board',
        1440,
        1080,
        true,
        'Das Board von Chronos mit den Spalten Geplant, In Arbeit und Fertig',
        'The Chronos board with the columns planned, in progress and done',
      ),
      shot(
        'chronos/features',
        1440,
        1080,
        true,
        'Funktionsübersicht von Chronos: Board, Timer und Kalender',
        'The Chronos feature overview: board, timer and calendar',
      ),
    ],
  },
  {
    id: 'hdrshot',
    icon: 'projects/hdrshot/icon.svg',
    name: 'Hdrshot',
    ghost: 'HDRSHOT',
    art: 'bars',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/hdrshot',
    download: 'https://github.com/snaketech-tu/hdrshot/releases/latest',
    website: 'https://snaketech-tu.github.io/hdrshot/',
    stack: ['Rust'],
    tagline: {
      de: 'Werkzeug für HDR-Screenshots',
      en: 'HDR screenshot tool',
    },
    description: {
      de: 'HDR-Screenshots, die überall richtig aussehen. Konvertiert außerdem die HDR-Bilder, die du schon hast.',
      en: 'HDR screenshots that look right everywhere. Also converts the HDR images you already have.',
    },
    about: {
      de: [
        'Ein Tastendruck im Spiel, und hdrshot speichert unter Windows einen HDR-Screenshot des Fensters: als HDR-PNG, AVIF oder Ultra-HDR-JPEG, dazu eine SDR-Kopie zum Einfügen in Discord.',
        'Game Bar und die NVIDIA-App speichern HDR-Screenshots als JPEG XR, das kaum ein Programm öffnen kann. hdrshot behält die Helligkeit des Spiels und schreibt Formate, die Browser, Discord und Handys richtig anzeigen.',
      ],
      en: [
        'Press one key in a game and hdrshot saves an HDR screenshot of its window on Windows: as HDR PNG, AVIF or Ultra HDR JPEG, with an SDR copy ready to paste into Discord.',
        'Game Bar and the NVIDIA app save HDR screenshots as JPEG XR, which few apps can open. hdrshot keeps the brightness of the game and writes formats that browsers, Discord and phones show correctly.',
      ],
    },
    features: {
      de: [
        'Liest JPEG XR, Gain-Map-JPEG, HEIC, OpenEXR, Radiance, HDR-PNG, HDR-AVIF und JPEG XL.',
        'Schreibt HDR-PNG, HDR-AVIF, Ultra-HDR-JPEG sowie SDR als PNG oder JPEG.',
        'Als Desktop-App, auf der Kommandozeile, im Browser, im Rechtsklick-Menü oder als überwachter Ordner.',
        'Konvertiert auch vorhandene HDR-Bilder unter Windows, macOS und Linux.',
        'Jeder Screenshot landet in einem Ordner pro Spiel, und eine Galerie listet alle nach Datum.',
      ],
      en: [
        'Reads JPEG XR, gain map JPEG, HEIC, OpenEXR, Radiance, HDR PNG, HDR AVIF and JPEG XL.',
        'Writes HDR PNG, HDR AVIF, Ultra HDR JPEG and SDR as PNG or JPEG.',
        'As a desktop app, on the command line, in the browser, from the right-click menu or as a watch folder.',
        'Also converts existing HDR images on Windows, macOS and Linux.',
        'Each screenshot is saved in a folder per game, and a gallery lists them all by date.',
      ],
    },
    gallery: [
      shot(
        'hdrshot/app',
        560,
        640,
        false,
        'Die Desktop-App hdrshot nach dem Konvertieren mehrerer Screenshots',
        'The hdrshot desktop app after converting a batch of screenshots',
      ),
      shot(
        'hdrshot/before-after',
        1376,
        576,
        true,
        'Ein Screenshot in zwei Hälften: links dunkel und grau, wie ihn eine App ohne HDR zeigt, rechts mit warmem Fackellicht, wie hdrshot ihn konvertiert',
        'One screenshot split in two: on the left dark and grey, as an app without HDR shows it, on the right with warm torchlight, as hdrshot converts it',
      ),
    ],
  },
  {
    id: 'kubri',
    icon: 'projects/kubri/icon.webp',
    name: 'Kubri',
    ghost: 'KUBRI',
    art: 'cubes',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/kubri',
    download: 'https://github.com/snaketech-tu/kubri/releases/latest',
    demo: 'https://snaketech-tu.github.io/kubri/demo/',
    stack: ['Rust', 'Tauri', 'Svelte'],
    tagline: {
      de: 'Kubernetes-GUI für Desktop und Browser',
      en: 'Kubernetes GUI for desktop and browser',
    },
    description: {
      de: 'Eine schnelle, hübsche und einfache Kubernetes-Oberfläche für Desktop und Browser, mit allen Funktionen von k9s.',
      en: 'A fast, pretty and simple Kubernetes GUI for desktop and browser, with every k9s feature.',
    },
    about: {
      de: [
        'Kubernetes, per Tastatur oder Maus. Kubri kann alles, was k9s kann, als App für den Desktop oder im Browser.',
        'Jede Ressource und jede CRD ist live zu sehen, mit Drill-downs, Logs, Shells und Port-Forwards. Aliase, Hotkeys, Plugins und Skins aus k9s funktionieren weiter.',
      ],
      en: [
        'Kubernetes, by keyboard or mouse. Kubri does everything k9s does, as an app for your desktop or your browser.',
        'Every resource and CRD is live, with drill-downs, logs, shells and port-forwards. Your k9s aliases, hotkeys, plugins and skins keep working.',
      ],
    },
    features: {
      de: [
        'Tastatur oder Maus: Die Tasten aus k9s funktionieren, und jede Aktion ist auch ein Button.',
        'Desktop oder Browser: eine kleine native App, ein Container fürs Team mit Passwort-Anmeldung oder ein Pod im Cluster.',
        'Strukturierte Logs: JSON-Felder als Spalten, Filter wie status>=500 und eine Ratenanzeige.',
        'Arbeitsbereich: Logs und Shells laufen weiter, während du durch den Cluster gehst.',
        'Topologie vom Deployment bis hinunter zu den Pods.',
        'Schutz für Produktion: farbiger Kontext, und jede Änderung zuerst als Dry-Run-Diff.',
      ],
      en: [
        'Keyboard or mouse: the keys you know from k9s work, and every action is a button too.',
        'Desktop or browser: a small native app, a container for your team with a password sign-in, or a pod in the cluster.',
        'Structured logs: JSON fields as columns, filters like status>=500 and a rate strip.',
        'Workspace: logs and shells keep running while you browse the cluster.',
        'Topology from a Deployment down to its pods.',
        'Production guard rails: a coloured context, and every change as a dry-run diff first.',
      ],
    },
    gallery: [
      shot(
        'kubri/pods',
        1440,
        900,
        true,
        'Kubri zeigt die Pods eines Namespace mit CPU und Speicher im Verhältnis zu ihren Requests',
        'Kubri listing the pods of a namespace, with CPU and memory against their requests',
      ),
      shot(
        'kubri/overview',
        1440,
        1008,
        true,
        'Cluster-Übersicht: Pods und Nodes, CPU und Speicher und die Objekte, die Aufmerksamkeit brauchen',
        'Cluster overview: pods and nodes, CPU and memory, and the objects that need attention',
      ),
      shot(
        'kubri/inspector',
        1440,
        900,
        true,
        'Ein Pod in einer Absturzschleife im Inspektor neben der Liste',
        'A crash-looping pod in the inspector beside the list',
      ),
      shot(
        'kubri/logs',
        1440,
        881,
        true,
        'Die zusammengeführten Logs eines Deployments als Tabelle aus JSON-Feldern, gefiltert nach status>=500',
        "A Deployment's merged logs as a table of JSON fields, filtered by status>=500",
      ),
      shot(
        'kubri/workspace',
        1440,
        881,
        true,
        'Die Pod-Liste mit einer Shell und den Logs eines Deployments nebeneinander im Arbeitsbereich',
        "The pod list with a shell and a Deployment's logs side by side in the workspace",
      ),
      shot(
        'kubri/topology',
        1440,
        900,
        true,
        'Topologie: Deployments bis hinunter zu ihren ReplicaSets und Pods',
        'Topology: deployments down to their replica sets and pods',
      ),
      shot(
        'kubri/guard-rails',
        1440,
        881,
        true,
        'Ein Image in einem Produktionskontext setzen: das Banner und die Änderung, wie der API-Server sie speichern würde',
        'Setting an image on a production context: the banner, and the change as the API server would store it',
      ),
    ],
  },
  {
    id: 'immersive-chat',
    icon: 'projects/immersive-chat/icon.svg',
    name: 'Immersive Chat',
    ghost: 'IMMERSIVE',
    art: 'wave',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/immersive-chat',
    download: 'https://github.com/snaketech-tu/immersive-chat/releases/latest',
    stack: ['Rust', 'Tauri'],
    tagline: {
      de: 'Stream-Chat als Overlay im Spiel',
      en: 'Stream chat overlay for games',
    },
    description: {
      de: 'Der Chat von Twitch, YouTube und Kick als durchsichtiges Overlay direkt über dem Spiel. Nur du siehst es, und per Hotkey antwortest du, ohne das Spiel zu verlassen.',
      en: 'Twitch, YouTube and Kick chat as a see-through overlay right on top of your game. Only you can see it, and a hotkey lets you reply without leaving the game.',
    },
    about: {
      de: [
        'Immersive Chat legt den Chat von Twitch, YouTube und Kick als durchsichtiges Overlay über das Spiel. Im Stream, in Aufnahmen und in Screenshots taucht es nicht auf.',
        'Dazu kommt eine schnelle Antwort per Hotkey: Taste drücken, tippen, Enter, und du bist wieder im Spiel. Ohne Alt-Tab.',
      ],
      en: [
        'Immersive Chat puts Twitch, YouTube and Kick chat on top of your game as a see-through overlay. It does not show up in your stream, recordings or screenshots.',
        'On top of that comes a quick reply hotkey: press a key, type, hit Enter, and you are back in the game. No Alt-Tab.',
      ],
    },
    features: {
      de: [
        'Durchsichtig und immer im Vordergrund. Jeder Klick geht durch das Overlay hindurch ins Spiel.',
        'Twitch, YouTube und Kick gleichzeitig, mit Emotes von 7TV, BetterTTV und FrankerFaceZ.',
        'Schnellantwort mit Vervollständigung für Emotes und Namen, auch als Antwort auf eine bestimmte Nachricht.',
        'Filter pro Plattform: Nutzer ausblenden, Bots, Befehle und einzelne Ereignisse.',
        'Themes zum Anpassen, mit Export, Import und Live-Vorschau.',
        'Oberfläche auf Deutsch und Englisch.',
      ],
      en: [
        'See-through and always on top. Every click passes through the overlay into the game.',
        'Twitch, YouTube and Kick at once, with emotes from 7TV, BetterTTV and FrankerFaceZ.',
        'Quick reply with completion for emotes and names, also as a reply to a specific message.',
        'Filters per platform: hidden users, bots, commands and single event types.',
        'Themes you can customise, with export, import and a live preview.',
        'English and German interface.',
      ],
    },
    gallery: [
      shot(
        'immersive-chat/overlay',
        1440,
        810,
        true,
        'Das Chat-Overlay von Immersive Chat rechts über einem Spiel, mit Nachrichten von Twitch, YouTube und Kick',
        'The Immersive Chat overlay on the right, on top of a game, with messages from Twitch, YouTube and Kick',
      ),
      shot(
        'immersive-chat/reply',
        1000,
        650,
        true,
        'Das Antwortfeld unter dem Overlay, mit einer Antwort auf eine bestimmte Nachricht',
        'The reply box below the overlay, replying to a specific message',
      ),
      shot(
        'immersive-chat/themes',
        860,
        820,
        true,
        'Die Theme-Galerie in den Einstellungen mit den mitgelieferten Designs',
        'The theme gallery in the settings, with the built-in designs',
      ),
    ],
  },
  {
    id: 'stackline',
    icon: 'projects/stackline/icon.svg',
    name: 'Stackline',
    ghost: 'STACKLINE',
    art: 'logs',
    status: 'open',
    context: 'side',
    repo: 'https://github.com/snaketech-tu/stackline',
    download: 'https://github.com/snaketech-tu/stackline/releases/latest',
    stack: ['Rust', 'Tauri', 'Svelte'],
    tagline: {
      de: 'Dashboard für Docker Swarm und Compose',
      en: 'Dashboard for Docker Swarm and Compose',
    },
    description: {
      de: 'Ein Dashboard für Docker Swarm und Compose, das nur liest, bis du etwas anderes erlaubst, mit Logs, die Stacktraces zusammenhalten.',
      en: 'A dashboard for Docker Swarm and Compose that is read-only until you say otherwise, with logs that keep stack traces together.',
    },
    about: {
      de: [
        'Stackline zeigt, welche Services Aufmerksamkeit brauchen, lässt dich fehlgeschlagene Tasks ansehen und Fehler über alle Replicas hinweg untersuchen.',
        'Es läuft auf deinem Rechner und verbindet sich lokal oder über SSH mit Docker. Auf den Servern muss kein Agent installiert werden.',
      ],
      en: [
        'Stackline shows which services need attention, lets you inspect failed tasks and investigate errors across replicas.',
        'It runs on your computer and connects to Docker locally or over SSH, with no agent to install on your servers.',
      ],
    },
    features: {
      de: [
        'Vollständige Stacktraces: Logs werden pro Replica gesammelt und mehrzeilige Einträge wieder zusammengesetzt.',
        'Wiederholte Fehler werden nach Exception und Meldung gruppiert, mit ihrer Häufigkeit über die Zeit.',
        'Logs durchsuchen, live verfolgen, als Link teilen und als .log, .jsonl oder .csv exportieren.',
        'Abstürze, Out-of-Memory-Kills und Deploys sind in den Zeitgrafiken markiert. Fehler, die erst nach einem Deploy auftreten, werden hervorgehoben.',
        'Jede Verbindung startet nur lesend. Erst wenn du es erlaubst, kann Stackline Services neu starten, stoppen, starten oder skalieren. Es legt nie etwas an und löscht nie etwas.',
        'Als Desktop-App für Windows, macOS und Linux oder als einzelne Binärdatei mit Dashboard im Browser.',
      ],
      en: [
        'Complete stack traces: logs are collected per replica and multiline entries are reassembled.',
        'Repeated errors are grouped by exception and message, with their frequency over time.',
        'Search logs, follow them live, share a link to the view and export .log, .jsonl or .csv.',
        'Crashes, out-of-memory kills and deploys are marked on the time graphs. Errors that only started after a deploy are flagged.',
        'Every connection starts read-only. Only after you allow it can Stackline restart, stop, start or scale services. It never creates or removes anything.',
        'As a desktop app for Windows, macOS and Linux, or a single binary that opens the dashboard in your browser.',
      ],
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
    tagline: {
      de: 'Mein Job mit Spring, Kubernetes und Docker',
      en: 'My day job with Spring, Kubernetes and Docker',
    },
    description: {
      de: 'Mein Job: ein B2B-Shop auf Basis des Spring Framework, betrieben mit Kubernetes und Docker. Der Code gehört meinem Arbeitgeber und bleibt privat.',
      en: 'My day job: a B2B shop built on the Spring Framework and run with Kubernetes and Docker. The code belongs to my employer and stays private.',
    },
    about: {
      de: [
        'Mehr kann ich hier nicht zeigen: Code, Screenshots und Zahlen gehören meinem Arbeitgeber.',
      ],
      en: ['I cannot show more here: code, screenshots and numbers belong to my employer.'],
    },
  },
];

const ARTS: readonly KeyArt[] = ['rings', 'bars', 'cubes', 'wave', 'nodes', 'logs'];

export const PROJECTS: readonly Project[] = ENTRIES.map((entry, index) => ({
  ...entry,
  ghost: entry.ghost ?? entry.name.toUpperCase(),
  art: entry.art ?? ARTS[index % ARTS.length],
}));

/** Title of the window around a project picture: a web app's address, or the app's name. */
export function windowTitle(project: Project): string {
  return project.webApp && project.website
    ? new URL(project.website).hostname.replace(/^www\./, '')
    : project.name;
}

/** Shape of the window's picture area: follows the picture, but never taller than 5:4. */
export function windowRatio(picture: Screenshot | undefined): number {
  return picture ? Math.max(picture.width / picture.height, 1.25) : 1.6;
}

export function findProject(id: string | undefined): Project | undefined {
  return PROJECTS.find((p) => p.id === id);
}
