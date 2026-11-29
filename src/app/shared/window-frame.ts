import { Component, input } from '@angular/core';

/**
 * A plain app window around a project picture: title bar with three dots and a title.
 * The picture goes inside the tag; an element marked with the attribute `bar` lands
 * on the right of the title bar.
 */
@Component({
  selector: 'app-window',
  template: `
    <div class="bar">
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="title">{{ title() }}</span>
      <span class="side"><ng-content select="[bar]" /></span>
    </div>
    <div class="view" [style.aspect-ratio]="ratio()"><ng-content /></div>
  `,
  host: { 'data-bs-theme': 'dark' },
  styles: `
    :host {
      display: block;
      overflow: hidden;
      border-radius: 12px;
      background: #0b0c0f;
      box-shadow:
        0 0 0 1px rgba(255, 255, 255, 0.08) inset,
        0 0 0 1px rgba(0, 0, 0, 0.5),
        0 44px 70px -34px rgba(0, 0, 0, 0.5),
        0 18px 30px -18px rgba(0, 0, 0, 0.3);
    }

    .bar {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 12px;
      height: 38px;
      padding-inline: 14px;
      background: #15181e;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    }

    .dots {
      display: flex;
      gap: 7px;

      i {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #343945;

        &:first-child {
          background: var(--azure);
        }
      }
    }

    .title {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 3px 16px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.05);
      font: 500 12px var(--font-text);
      letter-spacing: 0.01em;
      color: #a3a8b3;
    }

    .side {
      display: flex;
      justify-content: flex-end;
      min-width: 0;
    }

    .view {
      position: relative;
      overflow: hidden;
    }
  `,
})
export class WindowFrame {
  readonly title = input.required<string>();
  /** Width divided by height of the picture area. */
  readonly ratio = input(1.6);
}
