import { Lang } from '../../core/texts';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  title: string;
  sections: LegalSection[];
}

/**
 * Who is legally responsible for the site. `address` holds one entry per line.
 * Kept here rather than in `SITE` so the name and city ship only with the legal page:
 * they must not appear anywhere else on the site.
 */
export const OWNER = {
  name: 'Tolga Urhan',
  address: ['Ziegelstraße 10', '66113 Saarbrücken'],
} as const;

/**
 * Impressum and privacy policy. The owner's name and address come from `OWNER`, the e-mail
 * from `SITE`; both are filled in by the page.
 */
export const LEGAL: Record<'legal' | 'privacy', Record<Lang, LegalDoc>> = {
  legal: {
    de: {
      title: 'Impressum',
      sections: [
        {
          heading: 'Haftung für Inhalte',
          paragraphs: [
            'Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für ihre Richtigkeit, Vollständigkeit und Aktualität übernehme ich keine Gewähr.',
          ],
        },
        {
          heading: 'Haftung für Links',
          paragraphs: [
            'Diese Website verlinkt auf externe Seiten, zum Beispiel auf GitHub. Auf deren Inhalte habe ich keinen Einfluss. Für die Inhalte verlinkter Seiten ist der jeweilige Anbieter verantwortlich.',
          ],
        },
        {
          heading: 'Urheberrecht',
          paragraphs: [
            'Texte, Gestaltung und Grafiken dieser Website sind urheberrechtlich geschützt. Der Quellcode der verlinkten Open-Source-Projekte steht unter der Lizenz, die im jeweiligen Repository genannt ist.',
          ],
        },
      ],
    },
    en: {
      title: 'Legal notice',
      sections: [
        {
          heading: 'Liability for content',
          paragraphs: [
            'The content of this website was written with care. I give no guarantee that it is correct, complete or up to date.',
          ],
        },
        {
          heading: 'Liability for links',
          paragraphs: [
            'This website links to external sites such as GitHub. I have no influence on their content. The provider of a linked site is responsible for its content.',
          ],
        },
        {
          heading: 'Copyright',
          paragraphs: [
            'Texts, design and graphics of this website are protected by copyright. The source code of the linked open source projects is under the license named in each repository.',
          ],
        },
      ],
    },
  },
  privacy: {
    de: {
      title: 'Datenschutz',
      sections: [
        {
          heading: 'Kurz gesagt',
          paragraphs: [
            'Diese Website setzt keine Cookies und nutzt keine Analyse- oder Werbedienste. Schriften, Bilder und Skripte kommen vom selben Server wie die Seite. Die einzige Abfrage bei einem anderen Server gilt der Versionsnummer eines Projekts und geht an GitHub (siehe „Versionsnummern“).',
          ],
        },
        {
          heading: 'Hosting',
          paragraphs: [
            'Die Website wird über GitHub Pages ausgeliefert, einen Dienst der GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA. Beim Aufruf verarbeitet GitHub technisch notwendige Daten, insbesondere die IP-Adresse, um die Seite auszuliefern und den Dienst abzusichern. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse an einer sicheren und zuverlässigen Bereitstellung der Website.',
            'Dabei können Daten in die USA übertragen werden. Mehr dazu steht in der Datenschutzerklärung von GitHub.',
          ],
        },
        {
          heading: 'Versionsnummern',
          paragraphs: [
            'Damit die Versionsnummer eines Projekts aktuell ist, fragt dein Browser beim Ansehen eines Projekts die öffentliche Schnittstelle von GitHub (api.github.com) nach dessen neuester Version. Dabei erhält GitHub, das auch diese Website ausliefert, deine IP-Adresse. Weitere Angaben werden nicht übertragen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse an aktuellen Angaben.',
          ],
        },
        {
          heading: 'Speicher im Browser',
          paragraphs: [
            'Die Website merkt sich in deinem Browser (localStorage) das gewählte Farbschema, ob die Töne eingeschaltet und die Zifferntasten ausgeschaltet sind, wie oft du die Katze gestreichelt hast und für kurze Zeit die zuletzt abgefragten Versionsnummern samt Download-Adressen. Diese Werte bleiben auf deinem Gerät und werden nicht übertragen. Du kannst sie jederzeit über die Einstellungen deines Browsers löschen.',
          ],
        },
        {
          heading: 'Kontakt per E-Mail',
          paragraphs: [
            'Wenn du mir eine E-Mail schreibst, verarbeite ich deine Angaben, um deine Anfrage zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Ich lösche sie, sobald sie dafür nicht mehr gebraucht werden.',
          ],
        },
        {
          heading: 'Externe Links',
          paragraphs: [
            'Links zu GitHub, Ko-fi und zu Projektseiten führen zu anderen Anbietern. Erst wenn du einen solchen Link anklickst, werden Daten an den jeweiligen Anbieter übertragen.',
          ],
        },
        {
          heading: 'Deine Rechte',
          paragraphs: [
            'Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie das Recht, einer Verarbeitung zu widersprechen. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.',
          ],
        },
      ],
    },
    en: {
      title: 'Privacy',
      sections: [
        {
          heading: 'In short',
          paragraphs: [
            'This website sets no cookies and uses no analytics or advertising services. Fonts, images and scripts come from the same server as the page. The only request to another server asks for the version number of a project and goes to GitHub (see "Version numbers").',
          ],
        },
        {
          heading: 'Hosting',
          paragraphs: [
            'The website is served by GitHub Pages, a service of GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA. When you open it, GitHub processes technically necessary data, in particular your IP address, to deliver the page and to secure the service. The legal basis is Art. 6(1)(f) GDPR, the legitimate interest in providing the website securely and reliably.',
            'Data may be transferred to the USA in the process. GitHub explains the details in its privacy statement.',
          ],
        },
        {
          heading: 'Version numbers',
          paragraphs: [
            'To keep the version number of a project current, your browser asks the public interface of GitHub (api.github.com) for its latest release when you look at a project. GitHub, which also serves this website, receives your IP address in the process. Nothing else is transmitted. The legal basis is Art. 6(1)(f) GDPR, the legitimate interest in showing current information.',
          ],
        },
        {
          heading: 'Storage in your browser',
          paragraphs: [
            'The website remembers in your browser (localStorage) the color scheme you chose, whether sounds are on, whether the number keys are off, how often you petted the cat and, for a short time, the version numbers it last asked for, with their download addresses. These values stay on your device and are not transmitted. You can delete them at any time in your browser settings.',
          ],
        },
        {
          heading: 'Contact by e-mail',
          paragraphs: [
            'If you send me an e-mail, I process what you write in order to answer your request (Art. 6(1)(f) GDPR). I delete it once it is no longer needed for that.',
          ],
        },
        {
          heading: 'External links',
          paragraphs: [
            'Links to GitHub, Ko-fi and to project websites lead to other providers. Data is only transferred to such a provider once you click one of these links.',
          ],
        },
        {
          heading: 'Your rights',
          paragraphs: [
            'You have the right of access, rectification, erasure, restriction of processing and data portability, and the right to object to processing. You may also lodge a complaint with a data protection supervisory authority.',
          ],
        },
      ],
    },
  },
};
