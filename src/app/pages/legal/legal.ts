import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n';
import { SITE } from '../../core/site';
import { LEGAL, OWNER } from './legal-texts';

/** Impressum and privacy policy; which one follows from the URL. */
@Component({
  selector: 'app-legal',
  imports: [RouterLink],
  templateUrl: './legal.html',
  styleUrl: './legal.scss',
})
export class LegalPage {
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly owner = OWNER;
  protected readonly kind = computed(() =>
    this.i18n.page().kind === 'privacy' ? 'privacy' : 'legal',
  );
  protected readonly doc = computed(() => LEGAL[this.kind()][this.i18n.lang()]);
}
