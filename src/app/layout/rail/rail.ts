import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n';
import { Nav, SectionId } from '../../core/nav';
import { SITE } from '../../core/site';
import { Lang } from '../../core/texts';
import { store } from '../../core/store';

interface RailItem {
  id: SectionId;
  label: 'nHome' | 'nProj' | 'nAbout' | 'nContact';
  /** Path data of a 24x24 line icon. */
  icon: string;
}

/** The menu: a fixed icon rail on the left, a bottom bar on phones. */
@Component({
  selector: 'app-rail',
  imports: [RouterLink],
  templateUrl: './rail.html',
  styleUrl: './rail.scss',
})
export class Rail {
  protected readonly i18n = inject(I18n);
  protected readonly nav = inject(Nav);
  protected readonly site = SITE;

  /** On the home page the language switch keeps the section in view. */
  protected readonly fragment = computed(() =>
    this.i18n.page().kind === 'home' ? this.nav.section() : undefined,
  );

  /** A language picked by hand wins over the browser language on later visits. */
  protected remember(lang: Lang): void {
    store.set('lang', lang);
  }

  protected readonly items: readonly RailItem[] = [
    { id: 'home', label: 'nHome', icon: 'M3 11l9-8 9 8v9h-6v-6H9v6H3z' },
    { id: 'projects', label: 'nProj', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
    {
      id: 'about',
      label: 'nAbout',
      icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
    },
    { id: 'contact', label: 'nContact', icon: 'M3 6h18v12H3zM3 7l9 6 9-6' },
  ];
}
