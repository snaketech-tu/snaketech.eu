import { Project } from './projects';
import { Lang } from './texts';

type Text = Record<Lang, string>;

export interface Question {
  q: Text;
  a: Text;
}

/**
 * Questions and answers written by hand, per project. The answers repeat what each project's
 * README (or, for Chronos, chronosapp.eu) says. When a project changes, check its answers here.
 *
 * The key is the project's id in projects.ts. A project without an entry still gets questions
 * and answers: faqFor() writes them from the project's own facts.
 */
const FAQ: Record<string, readonly Question[]> = {
  chronos: [
    {
      q: { de: 'Für wen ist Chronos gedacht?', en: 'Who is Chronos for?' },
      a: {
        de: 'Für Künstler, die Aufträge annehmen, und für alle Freelancer, die für Kunden arbeiten. Es gibt fertige Vorlagen für Künstler, für Webdesigner und Entwickler und für Fotografen. Du kannst auch mit einem leeren Board anfangen.',
        en: 'For artists who take commissions and for every freelancer who works for clients. There are ready setups for artists, for web designers and developers and for photographers. You can also start with an empty board.',
      },
    },
    {
      q: { de: 'Kostet Chronos etwas?', en: 'Does Chronos cost anything?' },
      a: {
        de: 'Nein. Deine Seite, das Board, der Timer, die Anfrageformulare und die Zahlungsanfragen sind kostenlos.',
        en: 'No. Your page, the board, the timer, request forms and payment requests are free to use.',
      },
    },
    {
      q: {
        de: 'Behält Chronos einen Anteil von dem, was meine Kunden zahlen?',
        en: 'Does Chronos take a cut of what my clients pay?',
      },
      a: {
        de: 'Nein. Kunden bezahlen dich direkt, mit den Zahlungswegen, die du schon nutzt, etwa PayPal oder Überweisung. Das Geld läuft nie über Chronos.',
        en: 'No. Clients pay you directly, with the payment methods you already use, such as PayPal or a bank transfer. Chronos never touches the money.',
      },
    },
    {
      q: { de: 'Brauchen meine Kunden ein Konto?', en: 'Do my clients need an account?' },
      a: {
        de: 'Nein. Sie stellen Anfragen, verfolgen den Fortschritt und schreiben dir über Links, ohne sich zu registrieren.',
        en: 'No. They send requests, follow their work and message you through links, without signing up.',
      },
    },
    {
      q: { de: 'Kann ich meine Daten mitnehmen?', en: 'Can I take my data with me?' },
      a: {
        de: 'Ja. In den Einstellungen exportierst du jederzeit alles als Datei. Chronos wird in der EU gehostet.',
        en: 'Yes. Settings exports everything as a file whenever you like, and Chronos is hosted in the EU.',
      },
    },
    {
      q: { de: 'Ist der Quellcode öffentlich?', en: 'Is the source code public?' },
      a: {
        de: 'Nein, der Code ist privat. Die App selbst kannst du auf chronosapp.eu ausprobieren, dort gibt es auch eine Demo.',
        en: 'No, the code is private. You can try the app itself at chronosapp.eu, where there is also a demo.',
      },
    },
  ],

  hdrshot: [
    {
      q: { de: 'Was macht hdrshot?', en: 'What does hdrshot do?' },
      a: {
        de: 'Unter Windows speichert hdrshot mit Strg+Umschalt+Druck einen HDR-Screenshot des Spielfensters, als HDR-PNG, AVIF oder Ultra-HDR-JPEG mit einer SDR-Kopie. Außerdem konvertiert es HDR-Bilder, die du schon hast: Screenshots der Game Bar und der NVIDIA-App, HDR-Fotos vom Handy, OpenEXR und JPEG XL.',
        en: 'On Windows, hdrshot saves an HDR screenshot of the game window with Ctrl+Shift+PrtScn, as HDR PNG, AVIF or Ultra HDR JPEG with an SDR copy. It also converts the HDR images you already have: Game Bar and NVIDIA app screenshots, phone HDR photos, OpenEXR and JPEG XL.',
      },
    },
    {
      q: {
        de: 'Warum sehen meine HDR-Screenshots in anderen Apps dunkel und grau aus?',
        en: 'Why do my HDR screenshots look dark and gray in other apps?',
      },
      a: {
        de: 'Die Game Bar und die NVIDIA-App speichern HDR-Screenshots als JPEG XR. Das können nur wenige Apps öffnen, und eine App ohne HDR-Unterstützung zeigt die Datei dunkel und grau. hdrshot behält die Helligkeit des Spiels und schreibt Formate, die Browser, Discord und Handys richtig anzeigen.',
        en: 'Game Bar and the NVIDIA app save HDR screenshots as JPEG XR. Few apps can open that, and an app without HDR support shows the file dark and gray. hdrshot keeps the brightness of the game and writes formats that browsers, Discord and phones show correctly.',
      },
    },
    {
      q: { de: 'Auf welchen Systemen läuft hdrshot?', en: 'Which systems does hdrshot run on?' },
      a: {
        de: 'Konvertieren funktioniert unter Windows 10 und 11, macOS ab Version 11 und Linux. HDR-Screenshots aufnehmen kann nur die Desktop-App unter Windows. Die Desktop-App und das Kommandozeilen-Tool sind getrennte Downloads, ein Installer ist nicht nötig.',
        en: 'Converting works on Windows 10 and 11, macOS 11 or newer and Linux. Taking HDR screenshots is only possible with the desktop app on Windows. The desktop app and the command-line tool are separate downloads, and no installer is needed.',
      },
    },
    {
      q: {
        de: 'Kann ich hdrshot ohne Installation ausprobieren?',
        en: 'Can I try hdrshot without installing anything?',
      },
      a: {
        de: 'Ja, im Browser unter snaketech-tu.github.io/hdrshot. Dort läuft dieselbe Konvertierung auf deinem Rechner, die Bilder werden nie hochgeladen. Die Desktop-App ist schneller und kann mehr, zum Beispiel Screenshots aufnehmen und einen Ordner überwachen.',
        en: 'Yes, in the browser at snaketech-tu.github.io/hdrshot. It runs the same conversion on your computer, and images are never uploaded. The desktop app is faster and does more, for example taking screenshots and watching a folder.',
      },
    },
    {
      q: {
        de: 'Wie teile ich einen HDR-Screenshot in Discord?',
        en: 'How do I share an HDR screenshot on Discord?',
      },
      a: {
        de: '„Copy for Discord“ legt das Bild in einer Form in die Zwischenablage, die Discord mit richtigen Farben anzeigt. HDR funktioniert in Discord in der Desktop-App und in Chromium-Browsern auf einem HDR-Bildschirm. Die Handy-Apps zeigen HDR-Bilder nicht zuverlässig.',
        en: '"Copy for Discord" puts the image on the clipboard in a form Discord shows with correct colors. HDR in Discord works in the desktop app and in Chromium-based browsers on an HDR display. The mobile apps do not reliably show HDR images.',
      },
    },
    {
      q: {
        de: 'Warum warnt Windows oder macOS beim ersten Start?',
        en: 'Why does Windows or macOS warn me on first launch?',
      },
      a: {
        de: 'Die Builds sind nicht mit einem bezahlten Zertifikat signiert. Unter Windows wählst du im SmartScreen-Hinweis „Weitere Informationen“ und dann „Trotzdem ausführen“. Unter macOS wählst du in den Systemeinstellungen unter „Datenschutz & Sicherheit“ neben hdrshot „Dennoch öffnen“. hdrshot ist Open Source unter der Apache-2.0-Lizenz.',
        en: 'The builds are not signed with a paid certificate. On Windows, choose "More info" and then "Run anyway" in the SmartScreen notice. On macOS, open System Settings, Privacy & Security, and choose "Open Anyway" next to hdrshot. hdrshot is open source under the Apache-2.0 license.',
      },
    },
  ],

  kubri: [
    {
      q: { de: 'Was ist Kubri?', en: 'What is Kubri?' },
      a: {
        de: 'Eine Oberfläche für Kubernetes, als Desktop-App oder im Browser. Sie zeigt jede Ressource und jede CRD live, mit Logs, Shells, Port-Forwards und Helm, und lässt sich mit der Tastatur wie k9s oder mit der Maus bedienen.',
        en: 'A GUI for Kubernetes, as a desktop app or in the browser. It shows every resource and CRD live, with logs, shells, port-forwards and Helm, and works with the keyboard like k9s or with the mouse.',
      },
    },
    {
      q: {
        de: 'Ich nutze k9s. Wie schwer ist der Umstieg?',
        en: 'I use k9s. How hard is it to switch?',
      },
      a: {
        de: 'Kubri liest deine k9s-Konfiguration und nutzt dieselben Tasten, du kannst also sofort loslegen. Deine Aliase, Hotkeys, Plugins und Skins funktionieren weiter. Mit „:“ öffnest du die Befehlspalette, „?“ listet alle Tasten auf.',
        en: 'Kubri reads your k9s configuration and uses the same keys, so you can start right away. Your aliases, hotkeys, plugins and skins keep working. ":" opens the command palette and "?" lists every key.',
      },
    },
    {
      q: {
        de: 'Wie verbindet sich Kubri mit meinen Clustern?',
        en: 'How does Kubri connect to my clusters?',
      },
      a: {
        de: 'Über deine kubeconfig, genau wie kubectl: die Dateien aus KUBECONFIG oder ~/.kube/config. Ein Kontext, der mit kubectl funktioniert, funktioniert auch in Kubri.',
        en: 'Through your kubeconfig, just like kubectl: the files in KUBECONFIG, or ~/.kube/config. A context that works with kubectl works in Kubri.',
      },
    },
    {
      q: { de: 'Wo kann ich Kubri laufen lassen?', en: 'Where can I run Kubri?' },
      a: {
        de: 'Als Desktop-App unter Windows, macOS und Linux. Im Browser als Docker-Container mit Passwort-Anmeldung. Oder als Pod im Cluster mit eigenem Service-Account. Für Teams gibt es ein Helm-Chart mit OpenID Connect: Jeder arbeitet mit den eigenen Kubernetes-Rechten, und jede Änderung landet in einem Audit-Log.',
        en: 'As a desktop app on Windows, macOS and Linux. In the browser as a Docker container with a password sign-in. Or as a pod in the cluster with its own service account. For teams there is a Helm chart with OpenID Connect: everyone works with their own Kubernetes permissions, and every change goes to an audit log.',
      },
    },
    {
      q: {
        de: 'Wie schützt Kubri vor Fehlern in Produktion?',
        en: 'How does Kubri protect me from mistakes in production?',
      },
      a: {
        de: 'Jeder Kontext bekommt einen Namen und eine Farbe, Produktion ist deutlich markiert. Kontexte lassen sich auf nur lesend stellen oder sperren. Jede Änderung zeigt Kubri zuerst als serverseitigen Dry-Run mit Diff, und vor dem Löschen siehst du, was dadurch kaputtgeht.',
        en: 'Every context gets a name and a color, with a clear marker on production. Contexts can be read-only or locked. Kubri shows every change as a server-side dry run with a diff first, and before you delete something you see what would break.',
      },
    },
    {
      q: {
        de: 'Kann ich Kubri ohne Installation ansehen?',
        en: 'Can I look at Kubri without installing it?',
      },
      a: {
        de: 'Ja, es gibt eine Live-Demo im Browser, verlinkt oben auf dieser Seite. Kubri ist Open Source unter der Apache-2.0-Lizenz.',
        en: 'Yes, there is a live demo in the browser, linked at the top of this page. Kubri is open source under the Apache License 2.0.',
      },
    },
  ],

  'immersive-chat': [
    {
      q: {
        de: 'Welche Plattformen unterstützt Immersive Chat?',
        en: 'Which platforms does Immersive Chat support?',
      },
      a: {
        de: 'Twitch, YouTube und Kick sowie CHZZK, SOOP und Bilibili, alle zusammen in einem Chat. Emotes von 7TV, BetterTTV und FrankerFaceZ, Badges, Subs, Raids und Kanalpunkte werden angezeigt.',
        en: 'Twitch, YouTube and Kick, plus CHZZK, SOOP and Bilibili, all in one chat. It shows 7TV, BetterTTV and FrankerFaceZ emotes, badges, subs, raids and channel points.',
      },
    },
    {
      q: {
        de: 'Sehen meine Zuschauer das Overlay im Stream?',
        en: 'Do my viewers see the overlay on stream?',
      },
      a: {
        de: 'Nein. Unter Windows und macOS ist das Overlay für OBS, Discord und Aufnahmen unsichtbar. Wenn du es doch aufnehmen willst, schaltest du das ab. Unter Linux lässt es sich nicht vor der Bildschirmaufnahme verbergen und erscheint deshalb in OBS.',
        en: 'No. On Windows and macOS the overlay is hidden from OBS, Discord and recordings. You can turn that off if you do want to capture it. On Linux it cannot be hidden from screen capture, so it shows up in OBS.',
      },
    },
    {
      q: {
        de: 'Kann ich aus dem Spiel heraus antworten?',
        en: 'Can I reply from inside the game?',
      },
      a: {
        de: 'Ja. Strg+Umschalt+Enter öffnet ein Antwortfeld über dem Spiel, Enter sendet und bringt dich zurück ins Spiel. Antworten funktioniert für Twitch, die anderen Plattformen sind nur lesend. Dafür brauchst du einmalig eine kostenlose Twitch-Client-ID, die Einrichtung zeigt dir Schritt für Schritt, wie.',
        en: 'Yes. Ctrl+Shift+Enter opens a reply box over the game, and Enter sends it and puts you back in. Replying works for Twitch; the other platforms are read-only. You need a free Twitch Client ID once, and the setup shows you how, step by step.',
      },
    },
    {
      q: {
        de: 'Funktioniert das Overlay im Vollbildmodus?',
        en: 'Does the overlay work in fullscreen?',
      },
      a: {
        de: 'Stelle dein Spiel auf randloses Fenster. Über exklusives Vollbild kann kein Overlay zeichnen, und randlos sieht genauso aus. Spiele mit Anti-Cheat, die alle anderen Fenster überdecken, können das Overlay verbergen. Meist holt zweimal Strg+Umschalt+O es zurück.',
        en: 'Set your game to borderless window. No overlay can draw over exclusive fullscreen, and borderless looks the same. Games with anti-cheat that cover all other windows can hide the overlay; pressing Ctrl+Shift+O twice usually brings it back.',
      },
    },
    {
      q: {
        de: 'Stört das Overlay Maus und Tastatur im Spiel?',
        en: 'Does the overlay get in the way of mouse and keyboard?',
      },
      a: {
        de: 'Nein, Klicks gehen durch das Overlay hindurch. Der Chat blendet sich aus, wenn nichts passiert, und merkt sich Position und Größe, auch über mehrere Monitore.',
        en: 'No, clicks pass through the overlay. Chat fades out when nothing happens, and it remembers its position and size, also across several monitors.',
      },
    },
    {
      q: {
        de: 'Auf welchen Systemen läuft Immersive Chat?',
        en: 'Which systems does Immersive Chat run on?',
      },
      a: {
        de: 'Windows 10 (Version 2004) oder neuer, macOS 10.15 oder neuer und Linux (x64). Die App aktualisiert sich selbst und ist Open Source unter der Apache-2.0-Lizenz.',
        en: 'Windows 10 (version 2004) or newer, macOS 10.15 or newer and Linux (x64). The app updates itself and is open source under the Apache License 2.0.',
      },
    },
    {
      q: {
        de: 'Wie groß ist Immersive Chat?',
        en: 'How big is Immersive Chat?',
      },
      a: {
        de: 'Sehr klein. Der Windows-Download ist kleiner als 3 MB, weil die App in Rust mit Tauri geschrieben ist und das WebView nutzt, das dein System schon mitbringt, statt wie Electron-Apps einen ganzen Browser mitzuliefern. Sie wartet im Tray, bis du sie brauchst.',
        en: 'Very small. The Windows download is under 3 MB, because the app is written in Rust with Tauri and uses the WebView already built into your system instead of bundling a whole browser like Electron apps. It sits quietly in the tray until you need it.',
      },
    },
    {
      q: {
        de: 'In welchen Sprachen gibt es die App?',
        en: 'Which languages does the app speak?',
      },
      a: {
        de: 'Deutsch, Englisch, vereinfachtes Chinesisch, Japanisch und Koreanisch. Chat-Nachrichten auf Chinesisch, Japanisch und Koreanisch werden mit passenden Schriften angezeigt.',
        en: 'English, German, Simplified Chinese, Japanese and Korean. Chinese, Japanese and Korean chat messages show up with proper fonts.',
      },
    },
  ],

  stackline: [
    {
      q: {
        de: 'Muss ich auf meinen Servern etwas installieren?',
        en: 'Do I have to install anything on my servers?',
      },
      a: {
        de: 'Nein, es gibt keinen Agenten. Stackline läuft auf deinem Rechner und verbindet sich lokal oder über SSH mit Docker. Dafür nutzt es dein eigenes ssh samt Agent, Aliasen und ProxyJump. Private Schlüssel werden nie kopiert oder gespeichert.',
        en: 'No, there is no agent. Stackline runs on your computer and connects to Docker locally or over SSH. For that it uses your own ssh, including your agent, config aliases and ProxyJump. Private keys are never copied or stored.',
      },
    },
    {
      q: {
        de: 'Kann Stackline meine Container verändern?',
        en: 'Can Stackline change my containers?',
      },
      a: {
        de: 'Jede Verbindung startet nur lesend. Erst wenn du Änderungen für eine Verbindung erlaubst, kann Stackline die Container eines Service neu starten, stoppen und starten sowie einen Swarm-Service neu starten oder skalieren. Es legt nie etwas an und löscht nie etwas, fragt vor jeder Änderung nach und zeigt den passenden docker-Befehl.',
        en: "Every connection starts read-only. Only after you allow changes on a connection can Stackline restart, stop and start a service's containers, and restart or scale a swarm service. It never creates or removes anything, asks before each change and shows the matching docker command.",
      },
    },
    {
      q: {
        de: 'Was ist an den Logs anders als bei docker logs?',
        en: 'What is different about the logs compared to docker logs?',
      },
      a: {
        de: 'Logs werden pro Replica gesammelt und mehrzeilige Einträge wieder zusammengesetzt, sodass Stacktraces vollständig bleiben. Ähnliche Fehler werden nach Exception und Meldung gruppiert, und Abstürze, Out-of-Memory-Kills und Deploys sind auf der Zeitachse markiert.',
        en: 'Logs are collected per replica and multiline entries are reassembled, so stack traces stay complete. Similar errors are grouped by exception and message, and crashes, out-of-memory kills and deploys are marked on the timeline.',
      },
    },
    {
      q: {
        de: 'Wo liegen die Logs, und wie lange bleiben sie?',
        en: 'Where are the logs kept, and for how long?',
      },
      a: {
        de: 'In einem lokalen SQLite-Speicher auf deinem Rechner. Voreingestellt sind zwei Tage und höchstens 1 GiB, beides lässt sich in den Einstellungen ändern. Pro Service wählst du, ob seine Logs gesammelt werden.',
        en: 'In a local SQLite store on your computer. The defaults are two days and at most 1 GiB, and both can be changed in the preferences. You choose per service whether its logs are collected.',
      },
    },
    {
      q: { de: 'Funktioniert Stackline mit Podman?', en: 'Does Stackline work with Podman?' },
      a: {
        de: 'Ja. Podman beantwortet dieselbe API wie Docker, du musst nur seinen API-Socket einschalten. Container aus podman compose werden wie Compose-Projekte gruppiert. Einen Swarm-Modus hat Podman nicht.',
        en: 'Yes. Podman answers the same API as Docker; you only have to switch on its API socket. Containers started with podman compose are grouped like Compose projects. Podman has no swarm mode.',
      },
    },
    {
      q: {
        de: 'Auf welchen Systemen läuft Stackline?',
        en: 'Which systems does Stackline run on?',
      },
      a: {
        de: 'Als Desktop-App unter Windows, macOS und Linux oder als einzelne Binärdatei, die das Dashboard im Browser öffnet. Stackline ist Open Source unter der Apache-2.0-Lizenz.',
        en: 'As a desktop app on Windows, macOS and Linux, or as a single binary that opens the dashboard in your browser. Stackline is open source under the Apache-2.0 license.',
      },
    },
  ],

  'custom-software': [
    {
      q: { de: 'Was ist das für ein Projekt?', en: 'What kind of project is this?' },
      a: {
        de: 'Mein Job: individuelle Softwarelösungen im großen Maßstab, gebaut mit dem Spring Framework und betrieben mit Kubernetes und Docker.',
        en: 'My day job: custom software solutions at scale, built on the Spring Framework and run with Kubernetes and Docker.',
      },
    },
    {
      q: {
        de: 'Warum gibt es hier keinen Code und keine Screenshots?',
        en: 'Why is there no code and no screenshot here?',
      },
      a: {
        de: 'Code, Screenshots und Zahlen gehören meinem Arbeitgeber und bleiben privat.',
        en: 'Code, screenshots and numbers belong to my employer and stay private.',
      },
    },
    {
      q: {
        de: 'Wo kann ich Code von snake.tech ansehen?',
        en: 'Where can I look at code by snake.tech?',
      },
      a: {
        de: 'In den Projekten aus der Freizeit. hdrshot, Kubri, Immersive Chat und Stackline sind Open Source, ihr Code liegt öffentlich auf GitHub.',
        en: 'In the projects from my free time. hdrshot, Kubri, Immersive Chat and Stackline are open source, with their code public on GitHub.',
      },
    },
  ],
};

/**
 * The questions and answers of a project, shown at the bottom of its page and passed to search
 * engines as structured data: the ones written by hand above, or else a set written from what
 * the project's entry says (what it is, where to get it, what it is built with, who builds it).
 */
export function faqFor(project: Project): readonly Question[] {
  return FAQ[project.id] ?? fromFacts(project);
}

function fromFacts(p: Project): Question[] {
  const list = (lang: Lang, items: readonly string[]) =>
    new Intl.ListFormat(lang, { type: 'conjunction' }).format(items);
  const address = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const questions: Question[] = [
    { q: { en: `What is ${p.name}?`, de: `Was ist ${p.name}?` }, a: p.description },
  ];

  if (p.status === 'soon') {
    questions.push({
      q: { en: `Is ${p.name} finished?`, de: `Ist ${p.name} fertig?` },
      a: { en: 'Not yet. It is still in progress.', de: 'Noch nicht. Es ist noch in Arbeit.' },
    });
  }
  if (p.download) {
    questions.push({
      q: { en: `Where can I download ${p.name}?`, de: `Wo kann ich ${p.name} herunterladen?` },
      a: {
        en: `On the page of the latest release: ${address(p.download)}. It lists the files for every supported system.`,
        de: `Auf der Seite der neuesten Version: ${address(p.download)}. Dort stehen die Dateien für alle unterstützten Systeme.`,
      },
    });
  }
  const online = p.demo ?? (p.webApp ? p.website : undefined);
  if (online) {
    questions.push({
      q: {
        en: `Can I use ${p.name} in the browser?`,
        de: `Kann ich ${p.name} im Browser benutzen?`,
      },
      a: {
        en: `Yes, without installing anything: ${address(online)}.`,
        de: `Ja, ohne etwas zu installieren: ${address(online)}.`,
      },
    });
  }
  questions.push({
    q: { en: 'Is the source code public?', de: 'Ist der Quellcode öffentlich?' },
    a: p.repo
      ? {
          en: `Yes. The code is on GitHub: ${address(p.repo)}.`,
          de: `Ja. Der Code liegt auf GitHub: ${address(p.repo)}.`,
        }
      : p.context === 'work'
        ? {
            en: 'No. The code belongs to my employer and stays private.',
            de: 'Nein. Der Code gehört meinem Arbeitgeber und bleibt privat.',
          }
        : { en: 'No, the code is private.', de: 'Nein, der Code ist privat.' },
  });
  if (p.stack?.length) {
    questions.push({
      q: { en: `What is ${p.name} built with?`, de: `Womit ist ${p.name} gebaut?` },
      a: { en: `With ${list('en', p.stack)}.`, de: `Mit ${list('de', p.stack)}.` },
    });
  }
  questions.push({
    q: { en: `Who builds ${p.name}?`, de: `Wer baut ${p.name}?` },
    a:
      p.context === 'work'
        ? {
            en: 'I work on it in my day job as a software engineer.',
            de: 'Ich arbeite daran in meinem Job als Softwareentwickler.',
          }
        : {
            en: 'I build it on my own, in my free time.',
            de: 'Ich baue es allein, in meiner Freizeit.',
          },
  });
  return questions;
}
