/** Site-wide facts that are not translated. */
export const SITE = {
  brand: 'snake.tech',
  /** Public address of the site, used for canonical links and share previews. */
  url: 'https://snaketech.eu',
  role: 'Senior Software Engineer',
  github: 'https://github.com/snaketech-tu',
  githubUser: 'snaketech-tu',
  /** Discord user name. Discord has no public profile links, so the site offers to copy it. */
  discord: 'snake.tech',
  email: 'info@snaketech.eu',
  /** Who is legally responsible for the site (Impressum). `address` holds one entry per line. */
  owner: {
    name: 'snake.tech',
    address: ['TBD'],
  },
} as const;
