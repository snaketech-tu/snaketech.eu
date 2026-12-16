import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Appearance } from '../../core/appearance';
import { I18n } from '../../core/i18n';
import { Nav, SectionId } from '../../core/nav';
import { PaletteControl } from '../../core/palette-control';
import { SITE } from '../../core/site';
import { Sound } from '../../core/sound';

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
  protected readonly appearance = inject(Appearance);
  protected readonly palette = inject(PaletteControl);
  protected readonly sound = inject(Sound);
  protected readonly site = SITE;

  protected readonly moon = 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z';
  protected readonly sun =
    'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8';

  /** A speaker with sound waves, and one crossed out. */
  protected readonly soundOn =
    'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12';
  protected readonly soundOff = 'M4 9h4l5-4v14l-5-4H4zM16 9.5l5 5M21 9.5l-5 5';

  /** Position of the active section in the menu, -1 when none is (legal pages). */
  protected readonly activeIndex = computed(() =>
    this.items.findIndex((item) => item.id === this.nav.active()),
  );

  /** On the home page the language switch keeps the section in view. */
  protected readonly fragment = computed(() =>
    this.i18n.page().kind === 'home' ? this.nav.section() : undefined,
  );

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
