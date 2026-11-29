import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n';
import { Nav } from '../../core/nav';
import { PROJECTS, findProject } from '../../core/projects';
import { statsFor } from '../../core/stats';
import { KeyArtCanvas } from '../../shared/key-art';

/** One project: what it is, what it does, links and a screenshot gallery with a lightbox. */
@Component({
  selector: 'app-project',
  imports: [RouterLink, KeyArtCanvas],
  templateUrl: './project.html',
  styleUrl: './project.scss',
})
export class ProjectPage {
  protected readonly i18n = inject(I18n);
  protected readonly nav = inject(Nav);

  protected readonly project = computed(() => findProject(this.i18n.page().id));
  protected readonly index = computed(() => PROJECTS.findIndex((p) => p.id === this.project()?.id));
  protected readonly number = computed(() => String(this.index() + 1).padStart(2, '0'));
  protected readonly previous = computed(
    () => PROJECTS[(this.index() - 1 + PROJECTS.length) % PROJECTS.length],
  );
  protected readonly next = computed(() => PROJECTS[(this.index() + 1) % PROJECTS.length]);
  protected readonly stats = computed(() => statsFor(this.project()?.repo));
  protected readonly gallery = computed(() => this.project()?.gallery ?? []);

  /** Index of the screenshot open in the lightbox. */
  protected readonly open = signal(0);
  protected readonly zoomed = computed(() => this.gallery()[this.open()]);

  private readonly lightbox = viewChild<ElementRef<HTMLDialogElement>>('lightbox');

  protected zoom(index: number): void {
    this.open.set(index);
    this.lightbox()?.nativeElement.showModal();
  }

  protected step(by: number): void {
    const count = this.gallery().length;
    this.open.update((i) => (i + by + count) % count);
  }

  protected close(): void {
    this.lightbox()?.nativeElement.close();
  }

  protected onLightboxKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.step(1);
    if (event.key === 'ArrowLeft') this.step(-1);
  }

  /** A click on the dark backdrop (the dialog itself, not its content) closes it. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.lightbox()?.nativeElement) this.close();
  }

  protected format(value: number): string {
    return new Intl.NumberFormat(this.i18n.lang()).format(value);
  }
}
