import { Injectable, signal } from '@angular/core';

/** One short status message at the bottom of the screen. */
@Injectable({ providedIn: 'root' })
export class Toast {
  readonly message = signal('');
  readonly visible = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  show(message: string, ms = 2600): void {
    this.message.set(message);
    this.visible.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.visible.set(false), ms);
  }
}
