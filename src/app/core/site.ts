/** Site-wide facts that are not translated. */
export const SITE = {
  brand: 'snake.tech',
  /** Public address of the site, used for canonical links and share previews. */
  url: 'https://snaketech.eu',
  role: 'Senior Software Engineer',
  github: 'https://github.com/snaketech-tu',
  /** Placeholder until the real contact address is set. */
  email: 'hello@snaketech.eu',
  emailIsPlaceholder: true,
  /** Shows the small "under construction" chip while texts are still placeholders. */
  underConstruction: true,
  /**
   * Who is legally responsible for the site (Impressum). While `name` is empty,
   * the legal pages say that the details will follow.
   */
  owner: {
    name: '',
    street: '',
    city: '',
    country: 'Deutschland',
  },
} as const;

/** Skill meters on the "Loadout" slide. Values are placeholders. */
export const SKILLS: readonly { name: string; value: number }[] = [
  { name: 'Spring Boot', value: 95 },
  { name: 'Docker', value: 92 },
  { name: 'Kubernetes', value: 90 },
  { name: 'Java', value: 94 },
];
