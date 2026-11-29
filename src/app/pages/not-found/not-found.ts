import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="sec nf">
      <div class="container-xxl">
        <span class="shead lb">Error // 404</span>
        <h1>{{ i18n.t().nfTitle }}</h1>
        <p>{{ i18n.t().nfText }}</p>
        <a class="btn btn-primary btn-slant" [routerLink]="i18n.home()"
          ><span>{{ i18n.t().nfBack }}</span></a
        >
      </div>
    </section>
  `,
  styles: `
    .nf {
      background: radial-gradient(120% 90% at 20% 30%, var(--home-glow) 0%, var(--bg) 60%);
    }

    h1 {
      font: 800 clamp(40px, 7vw, 96px) / 0.95 var(--font-display);
      letter-spacing: -0.03em;
      margin: 16px 0 0;
      text-wrap: balance;
    }

    p {
      color: var(--text2);
      margin: 18px 0 28px;
    }
  `,
})
export class NotFoundPage {
  protected readonly i18n = inject(I18n);
}
