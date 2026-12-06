/** Pixel art as rows of letters: one letter per pixel, a dot for an empty one. */
export type Sprite = readonly string[];

/** Draws a sprite pixel by pixel. With `color`, every pixel gets that one colour. */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: Sprite,
  x: number,
  y: number,
  colors: Readonly<Record<string, string>>,
  color?: string,
): void {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue;
      ctx.fillStyle = color ?? colors[row[i]];
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  });
}

/**
 * A sprite painted once onto its own small canvas. Copying that with drawImage is much
 * cheaper per frame than filling every pixel again. Browser only.
 */
export function spriteCanvas(
  rows: Sprite,
  colors: Readonly<Record<string, string>>,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  drawSprite(canvas.getContext('2d')!, rows, 0, 0, colors);
  return canvas;
}
