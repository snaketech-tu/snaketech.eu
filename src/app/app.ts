import { DOCUMENT } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { I18n } from './core/i18n';
import { SITE } from './core/site';
import { Toast } from './core/toast';
import { Rail } from './layout/rail/rail';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Rail],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly i18n = inject(I18n);
  protected readonly toast = inject(Toast);
  protected readonly site = SITE;

  constructor() {
    const doc = inject(DOCUMENT);
    const title = inject(Title);
    const meta = inject(Meta);
    effect(() => {
      const t = this.i18n.t();
      doc.documentElement.lang = this.i18n.lang();
      title.setTitle(t.metaTitle);
      meta.updateTag({ name: 'description', content: t.metaDescription });
    });
  }
}
