import { Location } from '@angular/common';
import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../core/i18n';
import { prefersReducedMotion } from '../../../core/motion';
import { Nav } from '../../../core/nav';
import { PROJECTS, windowRatio, windowTitle } from '../../../core/projects';
import { SITE } from '../../../core/site';
import { refreshRelease, statsFor } from '../../../core/stats';
import { KeyArtCanvas } from '../../../shared/key-art';
import { WindowFrame } from '../../../shared/window-frame';

/** Projects: a picker with a thumb list, the project's name and facts, and its picture. */
@Component({
  selector: 'app-projects',
  imports: [RouterLink, KeyArtCanvas, WindowFrame],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly i18n = inject(I18n);
  private readonly location = inject(Location);
  protected readonly site = SITE;
  protected readonly projects = PROJECTS;

  /** The selected project. */
  protected readonly selected = signal(0);
  /** The project currently on screen; follows `selected` after the exit transition. */
  protected readonly shown = signal(0);
  protected readonly leaving = signal(false);

  protected readonly project = computed(() => this.projects[this.shown()]);
  protected readonly number = computed(() => String(this.shown() + 1).padStart(2, '0'));
  protected readonly total = String(PROJECTS.length).padStart(2, '0');
  /** Icons per row on phones: six fit, and more are spread evenly over the rows they need. */
  protected readonly perRow = Math.ceil(PROJECTS.length / Math.ceil(PROJECTS.length / 6));
  protected readonly shot = computed(() => this.project().gallery?.[0]);
  protected readonly stats = computed(() => statsFor(this.project().repo));
  protected readonly title = computed(() => windowTitle(this.project()));
  protected readonly ratio = computed(() => windowRatio(this.shot()));

  private readonly thumbs = viewChildren<ElementRef<HTMLAnchorElement>>('thumb');
  private swapTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // The version number comes with the build; GitHub is asked for a newer one once the
    // visitor has reached this section.
    const nav = inject(Nav);
    afterRenderEffect(() => {
      if (nav.section() === 'projects') void refreshRelease(this.project().repo);
    });
  }

  protected show(index: number): void {
    const next = (index + this.projects.length) % this.projects.length;
    this.selected.set(next);
    clearTimeout(this.swapTimer);
    if (prefersReducedMotion()) {
      this.shown.set(next);
      return;
    }
    this.leaving.set(true);
    this.swapTimer = setTimeout(() => {
      this.shown.set(next);
      this.leaving.set(false);
    }, 260);
  }

  /** Address of a project's page, as a plain link target. */
  protected href(id: string): string {
    return this.location.prepareExternalUrl(this.i18n.path({ kind: 'project', id }));
  }

  /**
   * A thumb is a link to the project's page. A plain click or tap selects the project
   * instead; with Ctrl, Shift or the middle button the link opens as usual.
   */
  protected pick(event: MouseEvent, index: number): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    this.show(index);
  }

  /** Arrow keys move through the thumb list. */
  protected onKey(event: KeyboardEvent): void {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const back = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!forward && !back) return;
    event.preventDefault();
    this.show(this.selected() + (forward ? 1 : -1));
    this.thumbs()[this.selected()]?.nativeElement.focus();
  }
}
