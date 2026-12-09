/** Site-wide facts that are not translated. */
export const SITE = {
  brand: 'snake.tech',
  /** The name as one word, as it is written in the "about" section and in the address. */
  name: 'SnakeTech',
  /** Public address of the site, used for canonical links and share previews. */
  url: 'https://snaketech.eu',
  role: 'Senior Software Engineer',
  github: 'https://github.com/snaketech-tu',
  githubUser: 'snaketech-tu',
  /** Discord user name. Discord has no public profile links, so the site offers to copy it. */
  discord: 'snake.tech',
  /** Ko-fi page, for visitors who want to support the projects. */
  kofi: 'https://ko-fi.com/snake_tech',
  kofiUser: 'snake_tech',
  email: 'info@snaketech.eu',
  /** Who is legally responsible for the site (Impressum). `address` holds one entry per line. */
  owner: {
    name: 'Tolga Urhan',
    address: ['Ziegelstraße 10', '66113 Saarbrücken'],
  },
} as const;
