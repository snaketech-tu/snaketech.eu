import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../core/i18n';
import { Nav } from '../../../core/nav';
import { PROJECTS, Project } from '../../../core/projects';
import { SITE } from '../../../core/site';
import { refreshRelease, statsFor } from '../../../core/stats';

/** The status line of a card: what it says, and whether its dot is azure (a release) or quiet. */
interface CardMeta {
  text: string;
  live: boolean;
}

/** Where the selection frame sits, in pixels inside the grid. */
interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Arrow keys and the step they take through the grid, in tiles (cols = tiles per row). */
const STEPS: Record<string, (cols: number) => number> = {
  ArrowLeft: () => -1,
  ArrowRight: () => 1,
  ArrowUp: (cols) => -cols,
  ArrowDown: (cols) => cols,
};

/**
 * Projects: every project at once, as a grid of cards that each lead to the project's page.
 * It works like the select screen of a game: the tiles slot in one by one, a frame follows
 * the tile under the mouse or the keyboard, the others step back, and the backdrop shows the
 * name of the selected one.
 */
@Component({
  selector: 'app-projects',
  imports: [RouterLink],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly projects = PROJECTS;
  /** All tiles: the projects and the GitHub tile. */
  protected readonly total = String(PROJECTS.length + 1).padStart(2, '0');

  private readonly grid = viewChild.required<ElementRef<HTMLElement>>('grid');

  /** The tile under the mouse, and the tile with keyboard focus. */
  private readonly hovered = signal<number | null>(null);
  private readonly focused = signal<number | null>(null);

  /** The selected tile: the mouse wins while it is over the grid, else the keyboard. */
  protected readonly aim = computed(() => this.hovered() ?? this.focused());
  /** The selection frame's box, kept after the selection ends so it fades out in place. */
  protected readonly frame = signal<Frame | null>(null);
  /** Off for the frame's first placement, so it appears on its tile instead of flying in. */
  protected readonly glide = signal(false);

  /** The selected slot as two digits, "--" while nothing is selected. */
  protected readonly slot = computed(() => {
    const aim = this.aim();
    return aim === null ? '--' : this.slotOf(aim);
  });

  /** The large word behind the grid: the selected project's name, else the section's. */
  protected readonly ghost = computed(() => {
    const aim = this.aim();
    if (aim === null) return this.i18n.t().nProj.toUpperCase();
    return PROJECTS[aim]?.ghost ?? 'GITHUB';
  });

  /**
   * One status line per project: release and downloads where GitHub has them, otherwise
   * whether the code is public. Follows the language (number format) and live releases.
   */
  protected readonly metas = computed(() => {
    const t = this.i18n.t();
    const count = new Intl.NumberFormat(this.i18n.lang() === 'de' ? 'de-DE' : 'en-US');
    return PROJECTS.map((p): CardMeta => {
      const stats = statsFor(p.repo);
      const parts = [
        stats?.release,
        stats?.downloads != null ? `${count.format(stats.downloads)} Downloads` : null,
      ].filter(Boolean);
      return parts.length
        ? { text: parts.join(' · '), live: true }
        : { text: t.status[p.status], live: false };
    });
  });

  constructor() {
    // The version numbers come with the build; GitHub is asked for newer ones once the
    // visitor has reached this section (each answer is kept for a while, see stats.ts).
    const nav = inject(Nav);
    afterRenderEffect(() => {
      if (nav.section() !== 'projects') return;
      for (const project of PROJECTS) void refreshRelease(project.repo);
    });

    // The frame follows the selection. It appears without gliding, then glides from tile to
    // tile; when the grid changes size (window, language), it is placed again.
    let shown = false;
    let glideFrame = 0;
    const cancelGlide = () => {
      if (glideFrame) {
        cancelAnimationFrame(glideFrame);
        glideFrame = 0;
      }
    };
    afterRenderEffect(() => {
      const aim = this.aim();
      cancelGlide();
      if (aim === null) {
        shown = false;
        this.glide.set(false);
        return;
      }
      this.glide.set(shown);
      this.place(aim);
      if (!shown) {
        // Wait two frames so the initial placement paints before transitions turn on.
        glideFrame = requestAnimationFrame(() => {
          glideFrame = requestAnimationFrame(() => {
            glideFrame = 0;
            if (this.aim() !== null) this.glide.set(true);
          });
        });
      }
      shown = true;
    });

    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(cancelGlide);
    afterNextRender(() => {
      const resized = new ResizeObserver(() => {
        const aim = this.aim();
        if (aim !== null) this.place(aim);
      });
      resized.observe(this.grid().nativeElement);
      destroyRef.onDestroy(() => resized.disconnect());
    });
  }

  /** Small labels at the foot of a card: the stack, or "Web app" for a web app without one. */
  protected chips(project: Project): readonly string[] {
    return project.stack ?? (project.webApp ? ['Web App'] : []);
  }

  /** A tile's number as a game shows a save slot: 01, 02, ... */
  protected slotOf(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  protected onPointer(event: PointerEvent): void {
    // a finger has no hover; a tap goes straight to the project
    if (event.pointerType === 'touch') return;
    const index = this.tileOf(event.target);
    if (index !== null) this.hovered.set(index);
  }

  protected onLeave(): void {
    this.hovered.set(null);
  }

  protected onFocus(event: FocusEvent): void {
    // only keyboard focus selects: a click focuses the card too, but the mouse is shown already
    const target = event.target as Element;
    if (target.matches(':focus-visible')) this.focused.set(this.tileOf(target));
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !(event.currentTarget as Node).contains(next)) this.focused.set(null);
  }

  /** Arrow keys move the focus from tile to tile, Home and End to the first and last. */
  protected steer(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const tiles = this.tiles();
    const current = this.tileOf(event.target);
    if (current === null) return;

    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tiles.length - 1;
    else if (event.key in STEPS) {
      // tiles per row: as many as share the first tile's top edge
      const top = tiles[0].offsetTop;
      const cols = tiles.filter((tile) => tile.offsetTop === top).length;
      next = current + STEPS[event.key](cols);
    } else return;

    // past the last row the arrow scrolls the page as usual
    if (next < 0 || next >= tiles.length || next === current) return;
    event.preventDefault();
    tiles[next].querySelector<HTMLElement>('a')?.focus();
  }

  private tiles(): HTMLElement[] {
    return [...this.grid().nativeElement.querySelectorAll<HTMLElement>('.cards > li')];
  }

  private tileOf(target: EventTarget | null): number | null {
    const tile = (target as Element | null)?.closest?.('.cards > li');
    const index = tile ? this.tiles().indexOf(tile as HTMLElement) : -1;
    return index < 0 ? null : index;
  }

  private place(index: number): void {
    const tile = this.tiles()[index];
    if (!tile) return;
    // offsets ignore the slide-in transform, so the frame lands where the tile will rest
    this.frame.set({
      x: tile.offsetLeft,
      y: tile.offsetTop,
      w: tile.offsetWidth,
      h: tile.offsetHeight,
    });
  }
}
