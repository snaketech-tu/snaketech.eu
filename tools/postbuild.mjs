// GitHub Pages serves 404.html for unknown paths. Give it the client-side app shell,
// so the Angular router can show the "not found" page (or any route that is not prerendered).
import { copyFile, access } from 'node:fs/promises';

const dir = new URL('../dist/snaketech/browser/', import.meta.url);
const shell = new URL('index.csr.html', dir);

try {
  await access(shell);
  await copyFile(shell, new URL('404.html', dir));
  console.log('postbuild: wrote 404.html');
} catch {
  console.error(
    'postbuild: dist/snaketech/browser/index.csr.html not found, 404.html was not written',
  );
  process.exit(1);
}
