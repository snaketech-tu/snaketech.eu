import { Lang } from './texts';

/** open: public with code link. locked: code is private. soon: still in progress. */
export type ProjectStatus = 'open' | 'locked' | 'soon';

/** product: commercial/SaaS web apps. game: indie games. tool: open-source tools & libraries. */
export type ProjectKind = 'product' | 'game' | 'tool';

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
  /** Also the last part of the project page's address. */
  id: string;
  /** Ids the project had before a rename. Their addresses lead on to the page of `id`. */
  formerIds?: readonly string[];
  name: string;
  /** The project's own app icon, a file in public/projects/<project>/. Without one, its first letter is shown. */
  icon?: string;
  /** Large outlined word on the project's card and behind its page. */
  ghost: string;
  /** Animated art behind the screenshot, see KeyArt. */
  art: KeyArt;
  status: ProjectStatus;
  kind: ProjectKind;
  /**
   * What it is in a few words. Shown in the browser title and in search results, which show
   * about 60 characters: name and tagline together should stay below that (the build checks).
   */
  tagline: Text;
  /** One or two sentences, for the top of the project page and search results. */
  description: Text;
  /** Longer paragraphs for the project page. */
  about?: TextList;
  /** Short feature list for the project page. */
  features?: TextList;
  repo?: string;
  website?: string;
  /** Set for web apps: the pictures then sit in a window titled with the site's address. */
  webApp?: boolean;
  /** A page where the project can be tried in the browser. */
  demo?: string;
  /** What the button to `demo` says when "Live demo" does not fit, for example "Online checker". */
  demoLabel?: Text;
  /**
   * Where to download the app: the page of its latest release, which lists every platform.
   * The project page also links each system's file directly, see release-files.ts.
   */
  download?: string;
  stack?: readonly string[];
  /** Screenshots; the first one also goes on the share card and into search data. */
  gallery?: readonly Screenshot[];
  /**
   * Set for the most-used tools: a larger card on the home page, with the description and this
   * picture of the gallery (0 is the first).
   */
  spotlight?: number;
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
 * A project as it is written down below. Only id, name, status, kind, tagline and
 * description are needed; everything else is optional, and `ghost` and `art` are filled in.
 */
type ProjectEntry = Omit<Project, 'ghost' | 'art'> & Partial<Pick<Project, 'ghost' | 'art'>>;

/**
 * The projects, in the order of the cards on the home page.
 *
 * Adding one here is all it takes: it gets its page in both languages, a card on the
 * home page, a place in the command palette and the sitemap, its data for search engines,
 * questions and answers (written from the entry by faqFor() in faq.ts unless faq.ts has its own) and a share
 * card (drawn by tools/make-share-cards.mjs on every deploy). Pictures go into
 * public/projects/<id>/.
 *
 * Renaming one: change `id` and put the old one into `formerIds`, so links to the old
 * address still arrive.
 */
const ENTRIES: readonly ProjectEntry[] = [
  {
    id: 'chronos',
    icon: 'projects/chronos/icon.svg',
    name: 'Chronos',
    ghost: 'CHRONOS',
    art: 'rings',
    status: 'locked',
    kind: 'product',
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
    id: 'kubri',
    icon: 'projects/kubri/icon.webp',
    name: 'Kubri',
    ghost: 'KUBRI',
    art: 'cubes',
    status: 'open',
    kind: 'tool',
    repo: 'https://github.com/snaketech-tu/kubri',
    download: 'https://github.com/snaketech-tu/kubri/releases/latest',
    demo: 'https://kubri.snaketech.eu/demo/',
    stack: ['Rust', 'Tauri', 'Svelte'],
    tagline: {
      de: 'Kubernetes-GUI für Desktop und Browser',
      en: 'Kubernetes GUI for desktop and browser',
    },
    description: {
      de: 'Sieh, was in deinem Kubernetes-Cluster Aufmerksamkeit braucht, lies die Logs und behebe es. Eine schnelle App mit allem, was k9s kann, auch im Browser.',
      en: 'See what needs attention in your Kubernetes cluster, read the logs and fix it in one fast app. With every k9s feature, for desktop and browser.',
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
        'Production guard rails: a colored context, and every change as a dry-run diff first.',
      ],
    },
    spotlight: 1,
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
    id: 'hdrshot',
    icon: 'projects/hdrshot/icon.svg',
    name: 'hdrshot',
    ghost: 'HDRSHOT',
    art: 'bars',
    status: 'open',
    kind: 'tool',
    repo: 'https://github.com/snaketech-tu/hdrshot',
    download: 'https://github.com/snaketech-tu/hdrshot/releases/latest',
    website: 'https://snaketech-tu.github.io/hdrshot/',
    stack: ['Rust'],
    tagline: {
      de: 'HDR-Screenshots, die überall richtig aussehen',
      en: 'HDR screenshots that look right everywhere',
    },
    description: {
      de: 'Geteilte HDR-Screenshots wirken oft dunkel und grau. hdrshot speichert sie so, dass Discord, Browser und Handys sie richtig zeigen, und konvertiert alte.',
      en: 'HDR screenshots often look dark and gray once shared. hdrshot saves them so Discord, browsers and phones show them right, and converts the ones you have.',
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
    spotlight: 1,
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
        'One screenshot split in two: on the left dark and gray, as an app without HDR shows it, on the right with warm torchlight, as hdrshot converts it',
      ),
    ],
  },
  {
    id: 'faktur4j',
    icon: 'projects/faktur4j/icon.svg',
    name: 'faktur4j',
    ghost: 'FAKTUR4J',
    art: 'rings',
    status: 'open',
    kind: 'tool',
    repo: 'https://github.com/snaketech-tu/faktur4j',
    download: 'https://github.com/snaketech-tu/faktur4j/releases/latest',
    demo: 'https://faktur4j.snaketech.eu/',
    demoLabel: { de: 'ZUGFeRD-Prüfer', en: 'ZUGFeRD checker' },
    stack: ['Java'],
    tagline: {
      de: 'E-Rechnungen für Java: ZUGFeRD und XRechnung',
      en: 'E-invoices for Java: ZUGFeRD and XRechnung',
    },
    description: {
      de: 'Liest, schreibt, zeichnet und prüft E-Rechnungen nach EN16931: ZUGFeRD, Factur-X und XRechnung. Als Java-Bibliothek, als Kommandozeilen-Tool oder als REST-Server für jede andere Sprache.',
      en: 'Reads, writes, draws and validates EN16931 e-invoices: ZUGFeRD, Factur-X and XRechnung. As a Java library, a command line tool or a REST server for every other language.',
    },
    about: {
      de: [
        'faktur4j liest, schreibt und prüft E-Rechnungen nach der europäischen Norm EN16931: ZUGFeRD, Factur-X und XRechnung, in den Syntaxen CII und UBL, als reines XML oder als PDF mit dem XML darin. Es berechnet außerdem Positionsbeträge, die Aufschlüsselung der Umsatzsteuer und die Summen und zeichnet die sichtbare Rechnung auf Deutsch oder Englisch.',
        'Es ist eine Bibliothek für Java 8 und neuer auf Maven Central. Das Kommandozeilen-Tool, der REST-Server und das Docker-Image leisten dasselbe für Programme in jeder anderen Sprache: JSON hinein, XML oder PDF heraus.',
        'faktur4j ist allein nach den Spezifikationen geschrieben. Jeder Build prüft die erzeugten Rechnungen mit unabhängigen, offiziellen Werkzeugen: das XML mit dem KoSIT-Validator, die PDFs mit veraPDF.',
      ],
      en: [
        'faktur4j reads, writes and validates e-invoices that follow the European standard EN16931: ZUGFeRD, Factur-X and XRechnung, in CII and UBL syntax, as plain XML or as a PDF with the XML inside. It also calculates line amounts, the VAT breakdown and the totals, and draws the visible invoice in German or English.',
        'It is a library for Java 8 and newer on Maven Central. The command line tool, the REST server and the Docker image do the same work for programs in any other language: JSON in, XML or PDF out.',
        'faktur4j is written from the specifications alone. Every build checks the generated invoices with independent, official tools: the XML with the KoSIT validator, the PDFs with veraPDF.',
      ],
    },
    features: {
      de: [
        'Schreibt EN16931-Rechnungen als CII (ZUGFeRD, Factur-X, XRechnung) und als UBL-Rechnungen und -Gutschriften (XRechnung, Peppol).',
        'Liest CII und UBL, auch das XML in einem hybriden PDF.',
        'Prüft die Geschäftsregeln von EN16931, die Codelisten und die XRechnung-Regeln, mit einer Meldung pro Problem.',
        'Hybride PDFs: bettet das XML in eine PDF/A-3-Datei ein und prüft, ob das sichtbare PDF dieselbe Rechnung zeigt wie das XML.',
        'Kleine Module: Wer nur XML schreibt, braucht weder PDF- noch Validator-Abhängigkeiten. Die Module Core, CII, UBL und JSON haben gar keine Laufzeitabhängigkeiten.',
        'Online-Prüfer: faktur4j.snaketech.eu prüft ZUGFeRD- und Factur-X-PDFs direkt im Browser. Die Rechnung wird nirgendwohin hochgeladen.',
        'Ein versioniertes JSON-Format der Rechnung mit JSON Schema, für Programme in jeder Sprache.',
        'Schnell: Das XML einer Rechnung mit zehn Positionen ist in Mikrosekunden gelesen oder geschrieben, gemessen mit JMH.',
      ],
      en: [
        'Writes EN16931 invoices as CII (ZUGFeRD, Factur-X, XRechnung) and as UBL invoices and credit notes (XRechnung, Peppol).',
        'Reads CII and UBL, including the XML inside a hybrid PDF.',
        'Checks the EN16931 business rules, the code lists and the XRechnung rules, with one finding per problem.',
        'Hybrid PDFs: embeds the XML in a PDF/A-3 file and checks whether the visible PDF shows the same invoice as the XML.',
        'Small modules: writing XML needs no PDF or validator dependencies. The core, CII, UBL and JSON modules have no runtime dependencies at all.',
        'Online checker: faktur4j.snaketech.eu checks ZUGFeRD and Factur-X PDFs right in the browser. The invoice is not uploaded anywhere.',
        'A versioned JSON form of the invoice with a JSON Schema, for programs in any language.',
        'Fast: the XML of an invoice with ten lines is read or written in microseconds, measured with JMH.',
      ],
    },
    gallery: [
      shot(
        'faktur4j/invoice',
        1440,
        900,
        true,
        'Ein Terminal, in dem faktur4j aus einer JSON-Datei ein hybrides PDF erzeugt, es prüft und das eingebettete XML ausgibt, daneben die gezeichnete Rechnung',
        'A terminal in which faktur4j creates a hybrid PDF from a JSON file, validates it and prints the embedded XML, with the drawn invoice beside it',
      ),
      shot(
        'faktur4j/how-it-works',
        1440,
        630,
        true,
        'Schaubild: Deine Anwendung übergibt eine Rechnung als Java-Modell oder JSON an faktur4j, das sie berechnet, prüft und zeichnet und XML oder ein hybrides PDF schreibt',
        'Diagram: your application passes an invoice as a Java model or as JSON to faktur4j, which calculates, checks and draws it and writes XML or a hybrid PDF',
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
    kind: 'tool',
    repo: 'https://github.com/snaketech-tu/immersive-chat',
    download: 'https://github.com/snaketech-tu/immersive-chat/releases/latest',
    stack: ['Rust', 'Tauri'],
    tagline: {
      de: 'Stream-Chat als Overlay im Spiel',
      en: 'Stream chat overlay for games',
    },
    description: {
      de: 'Dein Chat von Twitch, YouTube, Kick, CHZZK, SOOP und Bilibili direkt über dem Spiel. Nur du siehst ihn, und per Hotkey antwortest du, ohne das Spiel zu verlassen.',
      en: 'Your Twitch, YouTube, Kick, CHZZK, SOOP and Bilibili chat, right on top of your game. Only you can see it, and a hotkey lets you reply without leaving the game.',
    },
    about: {
      de: [
        'Immersive Chat legt deinen Chat von Twitch, YouTube, Kick, CHZZK, SOOP und Bilibili direkt über das Spiel. Nur du siehst ihn: Im Stream, in Aufnahmen und in Screenshots taucht das Overlay nicht auf.',
        'Zum Antworten drückst du einen Hotkey, tippst, drückst Enter und bist wieder im Spiel. Ohne Alt-Tab.',
        'Die App ist sehr leicht: Der Windows-Download ist kleiner als 3 MB, weil sie das WebView nutzt, das dein System schon mitbringt, statt einen eigenen Browser mitzuliefern.',
      ],
      en: [
        'Immersive Chat puts your Twitch, YouTube, Kick, CHZZK, SOOP and Bilibili chat right on top of your game. Only you can see it: the overlay does not show up in your stream, recordings or screenshots.',
        'To reply, you press a hotkey, type, hit Enter, and you are back in the game. No Alt-Tab.',
        'The app is very lightweight: the Windows download is under 3 MB, because it uses the WebView already built into your system instead of shipping its own browser.',
      ],
    },
    features: {
      de: [
        'Sechs Plattformen in einem Chat: Twitch, YouTube und Kick sowie CHZZK, SOOP und Bilibili, mit Emotes von 7TV, BetterTTV und FrankerFaceZ, Badges, Subs, Raids und Kanalpunkten.',
        'Unsichtbar für den Stream: unter Windows und macOS vor OBS, Discord und Aufnahmen verborgen. Wer das Overlay doch aufnehmen will, schaltet das ab.',
        'Antworten ohne Alt-Tab: Ein Hotkey öffnet ein Antwortfeld über dem Spiel, mit Vervollständigung für Emotes, Emojis und Namen. Antworten gehen an Twitch.',
        'Klicks gehen hindurch: Das Overlay ist Maus und Tastatur nie im Weg und blendet sich aus, wenn im Chat nichts passiert.',
        '11 Chat-Designs und ein Theme-Editor für eigene. Themes lassen sich als Datei importieren und exportieren.',
        'Bleibt, wo du es hinlegst: Position und Größe werden gemerkt, auch über mehrere Monitore.',
        'Filter für Bots, !Befehle und Nutzer, die du nicht sehen willst.',
        'Auf Deutsch, Englisch, vereinfachtem Chinesisch, Japanisch und Koreanisch.',
      ],
      en: [
        'Six platforms in one chat: Twitch, YouTube and Kick, plus CHZZK, SOOP and Bilibili, with 7TV, BetterTTV and FrankerFaceZ emotes, badges, subs, raids and channel points.',
        'Invisible to your stream: hidden from OBS, Discord and recordings on Windows and macOS. Turn that off if you do want to capture it.',
        'Reply without Alt-Tab: a hotkey opens a reply box over the game, with completion for emotes, emoji and names. Replies go to Twitch.',
        'Click-through: the overlay never gets in the way of your mouse or keyboard, and it fades out when chat is quiet.',
        '11 chat designs, plus a theme editor to make your own. Themes can be imported and exported as files.',
        'Stays where you put it: position and size are remembered, also across several monitors.',
        'Filters for bots, !commands and users you do not want to see.',
        'In English, German, Simplified Chinese, Japanese and Korean.',
      ],
    },
    gallery: [
      shot(
        'immersive-chat/overlay',
        1600,
        900,
        true,
        'Das Chat-Overlay von Immersive Chat links über einem Spiel, mit Nachrichten von Twitch, YouTube, Kick, CHZZK, SOOP und Bilibili',
        'The Immersive Chat overlay on the left, on top of a game, with messages from Twitch, YouTube, Kick, CHZZK, SOOP and Bilibili',
      ),
      shot(
        'immersive-chat/reply',
        780,
        840,
        true,
        'Das Antwortfeld über dem Overlay, mit einer Antwort auf eine bestimmte Twitch-Nachricht',
        'The reply box above the overlay, replying to a specific Twitch message',
      ),
      shot(
        'immersive-chat/settings',
        860,
        820,
        true,
        'Das Einstellungsfenster mit den Optionen für das Overlay und den sechs verbundenen Plattformen',
        'The settings window with the overlay options and the six connected platforms',
      ),
      shot(
        'immersive-chat/themes',
        860,
        820,
        true,
        'Die Theme-Galerie in den Einstellungen mit den mitgelieferten Chat-Designs',
        'The theme gallery in the settings, with the built-in chat designs',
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
    kind: 'tool',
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
    gallery: [
      shot(
        'stackline/overview',
        1356,
        857,
        true,
        'Übersicht in Stackline: vier von neun Services laufen, darunter die Liste der Services, die Aufmerksamkeit brauchen, und eine Zeitgrafik mit Fehlern, Warnungen und Deploys',
        'Overview in Stackline: four of nine services healthy, below them the list of services that need attention and a time graph of errors, warnings and deploys',
      ),
    ],
  },
  {
    id: 'vrr-deflicker',
    icon: 'projects/vrr-deflicker/icon.webp',
    name: 'VRR De-Flickerer',
    ghost: 'DEFLICKER',
    art: 'wave',
    status: 'open',
    kind: 'tool',
    repo: 'https://github.com/snaketech-tu/vrr-deflicker',
    download: 'https://github.com/snaketech-tu/vrr-deflicker/releases/latest',
    stack: ['C++', 'NVAPI', 'ADLX'],
    tagline: {
      de: 'Kein Flackern bei G-SYNC und FreeSync',
      en: 'Stops VRR flicker on G-SYNC and FreeSync',
    },
    description: {
      de: 'Eine kleine Tray-App für Windows, die das Helligkeitsflackern von G-SYNC- und FreeSync-Monitoren stoppt, während das Programm im Vordergrund mit niedriger oder unruhiger Bildrate zeichnet.',
      en: 'A small Windows tray app that stops the brightness flicker of G-SYNC and FreeSync monitors while the program in front draws at a low or unsteady frame rate.',
    },
    about: {
      de: [
        'Mit variabler Bildwiederholrate (VRR) aktualisiert der Monitor sein Bild immer dann, wenn das Programm im Vordergrund ein Bild liefert. Zeichnet es mit 20 bis 50 Bildern pro Sekunde oder in Schüben, springt die Bildwiederholrate hin und her. Viele Panels, vor allem OLED und VA, ändern mit der Rate leicht ihre Helligkeit, und diese Sprünge sind das Flackern. Typisch sind Browser, Electron-Apps wie Discord oder VS Code, Launcher und Spiele mit ungleichmäßigen Frametimes.',
        'VRR De-Flickerer ist eine einzelne kleine exe (unter 400 KB), ohne Installer und ohne Abhängigkeiten. Die App schläft, bis das Fenster im Vordergrund wechselt, und schleust nichts in andere Programme ein. Anti-Cheat und Overlays bleiben deshalb unberührt.',
        'Mit NVIDIA hält sie die Bildwiederholrate des Monitors oben, solange ein Programm von deiner Liste im Vordergrund ist. G-SYNC bleibt an, und der Bildschirm wird nicht schwarz. Das ist auf einer RTX 5070 Ti mit einem 165-Hz-OLED bestätigt. Der Schalter für AMD FreeSync und die Korrektur für Spiele um 60 fps sind experimentell und nur auf Wunsch aktiv.',
      ],
      en: [
        'With variable refresh rate (VRR) the monitor refreshes whenever the program in front delivers a frame. A program that draws at 20 to 50 fps, or in bursts, makes the refresh rate jump around. Many panels, OLED and VA in particular, change brightness slightly with the refresh rate, and those jumps are the flicker. Typical cases are browsers, Electron apps such as Discord or VS Code, launchers and games with uneven frame times.',
        'VRR De-Flickerer is one small exe (under 400 KB) with no installer and no dependencies. It sleeps until the focused window changes and injects nothing into other programs, so anti-cheat and overlays are not affected.',
        "On NVIDIA it keeps the display's refresh rate from dropping while a program on your list has focus. G-SYNC stays on and the screen does not blank. That is confirmed on an RTX 5070 Ti with a 165 Hz OLED. The switch for AMD FreeSync and the fix for games near 60 fps are experimental and opt-in.",
      ],
    },
    features: {
      de: [
        'Ein Hotkey: Strg+Alt+Umschalt+V setzt das Programm im Vordergrund auf die Liste, ein zweiter Druck nimmt es wieder herunter. Ein paar verbreitete Programme stehen von Anfang an darauf.',
        'NVIDIA: Solange ein gelistetes Programm im Vordergrund ist, bleibt der Monitor auf seiner vollen Rate. G-SYNC bleibt an, und der Bildschirm wird nicht schwarz.',
        'Eine Einstellung pro Programm: konstant die volle Rate für Desktop-Programme oder nie unter die Hälfte oder drei Viertel davon für Spiele, die so den größten Teil von VRR behalten (experimentell).',
        'Alles, was nicht auf der Liste steht, behält VRR.',
        'AMD (experimentell): schaltet FreeSync aus, solange ein gelistetes Programm im Vordergrund ist, und danach wieder ein.',
        'Spiele um 60 fps (NVIDIA, experimentell): eine Treibereinstellung auf Wunsch, mit der der Treiber Bilder nur noch verdoppelt, wenn es nötig ist.',
        'Rückgängig durch Beenden: Die App stellt den Monitor zurück, wenn ein gelistetes Programm den Fokus verliert, wenn sie beendet wird und wenn Windows herunterfährt.',
      ],
      en: [
        'One hotkey: Ctrl+Alt+Shift+V adds the program in front to the list, and pressing it again removes it. A few common programs are listed from the start.',
        'NVIDIA: while a listed program has focus, the display stays at its full rate. G-SYNC stays on and the screen does not blank.',
        'A setting per program: steady at the full rate for desktop programs, or never below half or three quarters of it for games, which then keep most of VRR (experimental).',
        'Everything that is not on the list keeps VRR.',
        'AMD (experimental): switches FreeSync off while a listed program has focus, and back on afterwards.',
        'Games near 60 fps (NVIDIA, experimental): an opt-in driver setting that makes the driver double frames only when it has to.',
        'Undo by exiting: the app puts the display back when a listed program loses focus, when it exits and when Windows shuts down.',
      ],
    },
    gallery: [
      shot(
        'vrr-deflicker/app',
        377,
        718,
        false,
        'VRR De-Flickerer mit der Liste der Programme, darunter steamwebhelper.exe mit den Einstellungen Steady 165 Hz, Never below 82 Hz und Never below 124 Hz',
        'VRR De-Flickerer with its list of programs, among them steamwebhelper.exe with the settings steady 165 Hz, never below 82 Hz and never below 124 Hz',
      ),
    ],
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
