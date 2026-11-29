import { Component, computed, inject } from '@angular/core';
import { I18n } from '../../core/i18n';
import { Nav } from '../../core/nav';
import { CatMood, PixelCat } from '../../shared/pixel-cat';

/**
 * The cat tags along once you leave the home screen: curious on the projects,
 * asleep in the dark "about" section, waving at the contact section.
 */
@Component({
  selector: 'app-companion',
  imports: [PixelCat],
  template: `
    <div class="spot" [class.on]="visible()" [attr.inert]="visible() ? null : ''">
      <app-pixel-cat [label]="i18n.t().petLabel" [mood]="mood()" />
    </div>
  `,
  styles: `
    .spot {
      position: fixed;
      z-index: 40;
      right: max(22px, env(safe-area-inset-right, 0px));
      bottom: 84px;
      width: 84px;
      opacity: 0;
      transform: translateY(40px);
      pointer-events: none;
      transition:
        opacity 0.3s,
        transform 0.45s cubic-bezier(0.3, 1.5, 0.5, 1);

      &.on {
        opacity: 1;
        transform: none;
        pointer-events: auto;
      }
    }

    // On phones the cat would cover the text, so it stays on the home screen.
    @media (max-width: 767.98px) {
      .spot {
        display: none;
      }
    }
  `,
})
export class Companion {
  protected readonly i18n = inject(I18n);
  private readonly nav = inject(Nav);

  /** On the home screen and in the 404 game the cat is on stage itself. */
  protected readonly visible = computed(
    () => this.nav.active() !== 'home' && this.i18n.page().kind !== 'notFound',
  );

  protected readonly mood = computed<CatMood>(() => {
    if (this.i18n.page().kind !== 'home') return 'idle';
    switch (this.nav.section()) {
      case 'projects':
        return 'curious';
      case 'about':
        return 'sleep';
      case 'contact':
        return 'wave';
      default:
        return 'idle';
    }
  });
}
