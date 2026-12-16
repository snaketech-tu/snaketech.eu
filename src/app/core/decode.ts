import { prefersReducedMotion } from './motion';

/** Characters a label flickers through before it settles, like a terminal or a game HUD. */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#<>_';

/**
 * Lets the text of `element` decode itself: the letters run through random characters and
 * settle from left to right within `duration` ms. Only the text nodes change, and only for a
 * moment; if Angular writes a new text meanwhile (a language switch), the effect steps aside.
 */
export function decode(element: Element, duration = 420): void {
  if (prefersReducedMotion()) return;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; text: string; chars: string[]; shown: string }[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.nodeValue ?? '';
    if (text.trim()) nodes.push({ node: node as Text, text, chars: [...text], shown: text });
  }
  if (!nodes.length) return;

  const start = performance.now();
  const step = (now: number) => {
    if (!element.isConnected) return;
    const progress = Math.max(0, Math.min((now - start) / duration, 1));
    let running = false;
    for (const entry of nodes) {
      // someone else changed the text: leave it alone from now on
      if (entry.node.nodeValue !== entry.shown) continue;
      const settled = Math.floor(progress * entry.chars.length);
      entry.shown =
        progress >= 1
          ? entry.text
          : entry.chars
              .map((char, i) =>
                i < settled || char === ' '
                  ? char
                  : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
              )
              .join('');
      entry.node.nodeValue = entry.shown;
      running ||= progress < 1;
    }
    if (running) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
