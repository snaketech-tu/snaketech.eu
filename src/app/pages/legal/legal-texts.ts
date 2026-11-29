import { Lang } from '../../core/texts';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  title: string;
  /** Shown instead of the owner's details while they are not filled in. */
  pending?: string;
  sections: LegalSection[];
}

/**
 * Impressum and privacy policy. The owner's name, address and e-mail are filled in from
 * `SITE` by the page; this file holds the wording only.
 */
export const LEGAL: Record<'legal' | 'privacy', Record<Lang, LegalDoc>> = {
  legal: {
    de: {
      title: 'Impressum',
      pending: 'Name und Anschrift werden ergänzt.',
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
      pending: 'Name and address will be added.',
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
            'Texts, design and graphics of this website are protected by copyright. The source code of the linked open source projects is under the licence named in each repository.',
          ],
        },
      ],
    },
  },
  privacy: {
    de: {
      title: 'Datenschutz',
      pending: 'Name und Anschrift des Verantwortlichen werden ergänzt.',
      sections: [
        {
          heading: 'Kurz gesagt',
          paragraphs: [
            'Diese Website setzt keine Cookies, nutzt keine Analyse- oder Werbedienste und lädt keine Inhalte von Drittanbietern. Schriften, Bilder und Skripte kommen vom selben Server wie die Seite.',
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
          heading: 'Speicher im Browser',
          paragraphs: [
            'Die Website merkt sich in deinem Browser (localStorage) die gewählte Sprache, das gewählte Farbschema und wie oft du die Katze gestreichelt hast. Diese Werte bleiben auf deinem Gerät und werden nicht übertragen. Du kannst sie jederzeit über die Einstellungen deines Browsers löschen.',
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
            'Links zu GitHub und zu Projektseiten führen zu anderen Anbietern. Erst wenn du einen solchen Link anklickst, werden Daten an den jeweiligen Anbieter übertragen.',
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
      pending: "The controller's name and address will be added.",
      sections: [
        {
          heading: 'In short',
          paragraphs: [
            'This website sets no cookies, uses no analytics or advertising services and loads nothing from third parties. Fonts, images and scripts come from the same server as the page.',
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
          heading: 'Storage in your browser',
          paragraphs: [
            'The website remembers in your browser (localStorage) the language you chose, the colour scheme you chose and how often you petted the cat. These values stay on your device and are not transmitted. You can delete them at any time in your browser settings.',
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
            'Links to GitHub and to project websites lead to other providers. Data is only transferred to such a provider once you click one of these links.',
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
