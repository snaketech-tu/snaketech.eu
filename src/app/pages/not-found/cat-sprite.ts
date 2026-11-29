import { AZURE } from '../../core/theme';

/**
 * The cat as pixel art, for the game on the 404 page.
 * Everywhere else it is the vector illustration in shared/mascot.
 */
const COLORS: Record<string, string> = {
  K: '#262b3b', // outline
  G: '#9aa1b0', // grey fur
  D: '#5f6778', // tabby stripes
  W: '#f5f7fb', // muzzle, shirt, paws
  P: '#ff9fb8', // ears, nose, hearts
  B: '#e89bb0', // blush
  A: AZURE, // bow tie
  N: '#0c7fe0', // bow tie knot
  T: '#16181f', // tuxedo
  L: '#4a5062', // lapel
  S: '#b9bfcc', // shirt buttons
  E: '#7fe3a0', // eyes
};

// Left half of the cat; every row is mirrored to make the full sprite.
const HALF = [
  '...KK.........',
  '..KGGK........',
  '..KGPGK.......',
  '..KGPPGKKKKKKK',
  '..KGPPGGGGDGGD',
  '.KGGGGGGGGDGGD',
  '.KGGGGGGGGGGGD',
  'KGGDGGGGGGGGGG',
  'KGGGGGGGGGGGGG',
  'KDDGGGGGGGGGGG',
  'KGGGGGGGGGGGGG',
  'KDDGGGGGGGGGGG',
  'KGGGGGGGGGGWWW',
  '.KGBBGGGGGWWWP',
  '.KGBBGGGGGWWKW',
  '..KGGGGGGGWWWK',
  '...KKGGGGGGWWW',
  '.....KTTTWWAAW',
  '....KTTTTLWAAN',
  '...KTTTTTLWAAW',
  '...KTTKTTTLWWW',
  '...KTTKTTTLWWS',
  '...KTTKTTTTLWW',
  '...KTTKTTTTLWS',
  '...KTTKTTTTTLW',
  '...KGGKTTTTTTT',
  '...KWWKTTTTTTT',
  '....KKKTTTTTTT',
  '......KTTTTTTK',
  '......KTTTTTK.',
  '......KTTTTTK.',
  '.....KGGGGGGK.',
  '.....KWWWWWWK.',
  '.....KKKKKKKK.',
];
const ROWS = HALF.map((row) => row + [...row].reverse().join(''));

const EYE = ['.KK.', 'KWKK', 'KKKK', 'KEEK', '.KK.'];
const SHUT = ['....', '....', 'KKKK', '....', '....'];
const HAPPY = ['....', '.KK.', 'K..K', '....', '....'];

export const CAT_SPRITE = {
  rows: ROWS,
  colors: COLORS,
  eyes: { open: EYE, shut: SHUT, happy: HAPPY },
};
