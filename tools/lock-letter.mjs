// Encrypts the letter in private/muru (never committed) into public/muru/letter.bin.
//
//   node tools/lock-letter.mjs                    asks for the password
//   node tools/lock-letter.mjs <password file>    reads it from a file
//
// letter.bin: iterations (4 bytes) | salt (16) | iv (12) | AES-256-GCM ciphertext + tag.
// Inside: length of the index (4 bytes) | index (JSON) | the pictures, one after the other.
// public/muru/muru.js holds the other half: `normalise` and the format have to match it.
import { webcrypto as crypto } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';

const ITERATIONS = 1_000_000;
const LEAST_CHARACTERS = 12;
const from = new URL('../private/muru/', import.meta.url);
const normalise = (text) => text.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();

async function askPassword() {
  const line = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await line.question('Password for the letter: ');
  line.close();
  return answer;
}

const [passwordFile, out = new URL('../public/muru/letter.bin', import.meta.url)] =
  process.argv.slice(2);
const password = normalise(
  passwordFile ? await readFile(passwordFile, 'utf8') : await askPassword(),
);
if (!password) throw new Error('The password is empty.');
if (password.length < LEAST_CHARACTERS) {
  console.warn(`Warning: shorter than ${LEAST_CHARACTERS} characters, so it could be guessed.`);
}

const html = (await readFile(new URL('letter.html', from), 'utf8')).replace(/<!--.*?-->\s*/gs, '');
const [, wish, text] = html.match(/<h1>(.*?)<\/h1>\s*(.*)/s);
const drawings = JSON.parse(await readFile(new URL('pictures.json', from), 'utf8'));
const names = [
  'us/me.webp',
  'us/her.webp',
  ...drawings.map((_, i) => `pictures/${String(i + 1).padStart(2, '0')}.webp`),
];
const files = await Promise.all(names.map((name) => readFile(new URL(name, from))));

const index = Buffer.from(
  JSON.stringify({ wish, text, drawings, sizes: files.map((file) => file.length) }),
);
const indexLength = Buffer.alloc(4);
indexLength.writeUInt32BE(index.length);

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const secret = await crypto.subtle.importKey(
  'raw',
  new TextEncoder().encode(password),
  'PBKDF2',
  false,
  ['deriveKey'],
);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
  secret,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const locked = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv },
  key,
  Buffer.concat([indexLength, index, ...files]),
);
const iterations = Buffer.alloc(4);
iterations.writeUInt32BE(ITERATIONS);
const bin = Buffer.concat([iterations, salt, iv, Buffer.from(locked)]);
await writeFile(out, bin);
console.log(
  `Locked the letter and ${files.length} pictures (${(bin.length / 1e6).toFixed(1)} MB).`,
);
