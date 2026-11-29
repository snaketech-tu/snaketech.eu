import { Injectable, signal } from '@angular/core';

/** Whether the command palette is open. The palette itself lives in layout/palette. */
@Injectable({ providedIn: 'root' })
export class PaletteControl {
  readonly open = signal(false);
}
