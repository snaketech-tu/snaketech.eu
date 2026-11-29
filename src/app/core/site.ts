/** Site-wide facts that are not translated. */
export const SITE = {
  brand: 'snake.tech',
  role: 'Senior Software Engineer',
  github: 'https://github.com/snaketech-tu',
  /** Placeholder until the real contact address is set. */
  email: 'hello@snaketech.eu',
  emailIsPlaceholder: true,
  /** Shows the small "under construction" chip while texts are still placeholders. */
  underConstruction: true,
} as const;

/** Skill meters on the "Loadout" slide. Values are placeholders. */
export const SKILLS: readonly { name: string; value: number }[] = [
  { name: 'Spring Boot', value: 95 },
  { name: 'Docker', value: 92 },
  { name: 'Kubernetes', value: 90 },
  { name: 'Java', value: 94 },
];
