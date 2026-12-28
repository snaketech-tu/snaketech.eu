import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Appearance } from '../../core/appearance';
import { CatState } from '../../core/cat-state';
import { I18n } from '../../core/i18n';
import { Keys } from '../../core/keys';
import { onWindow } from '../../core/motion';
import { Nav, SECTIONS } from '../../core/nav';
import { PaletteControl } from '../../core/palette-control';
import { PROJECTS } from '../../core/projects';
import { SITE } from '../../core/site';
import { Sound } from '../../core/sound';
import { Toast } from '../../core/toast';

interface Command {
  id: string;
  group: string;
  title: string;
  run: () => void;
}

/**
 * Command palette: Ctrl+K (or ⌘K) opens a search over everything the site can do.
 * Type to filter, arrow keys to move, Enter to run.
 */
@Component({
  selector: 'app-palette',
  templateUrl: './palette.html',
  styleUrl: './palette.scss',
})
export class Palette {
  protected readonly i18n = inject(I18n);
  protected readonly control = inject(PaletteControl);
  protected readonly query = signal('');
  protected readonly index = signal(0);

  private readonly nav = inject(Nav);
  private readonly router = inject(Router);
  private readonly appearance = inject(Appearance);
  private readonly sound = inject(Sound);
  private readonly keys = inject(Keys);
  private readonly cat = inject(CatState);
  private readonly toast = inject(Toast);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');

  private readonly commands = computed<Command[]>(() => {
    const t = this.i18n.t();
    const lang = this.i18n.lang();
    const other = lang === 'de' ? 'en' : 'de';
    const labels = { home: t.nHome, projects: t.nProj, about: t.nAbout, contact: t.nContact };
    return [
      ...SECTIONS.map((id) => ({
        id,
        group: t.palGo,
        title: labels[id],
        run: () => this.nav.go(null, id),
      })),
      ...PROJECTS.map((project) => ({
        id: `project-${project.id}`,
        group: t.palProject,
        title: project.name,
        run: () =>
          void this.router.navigateByUrl(this.i18n.path({ kind: 'project', id: project.id })),
      })),
      {
        id: 'theme',
        group: t.palAction,
        title: this.appearance.dark() ? t.themeLight : t.themeDark,
        run: () => this.appearance.toggle(),
      },
      {
        id: 'sound',
        group: t.palAction,
        title: this.sound.enabled() ? t.palMute : t.palSound,
        run: () => this.sound.toggle(),
      },
      {
        id: 'keys',
        group: t.palAction,
        title: this.keys.enabled() ? t.palKeysOff : t.palKeysOn,
        run: () => {
          this.keys.toggle();
          this.toast.show(this.keys.enabled() ? t.keysOn : t.keysOff);
        },
      },
      {
        id: 'lang',
        group: t.palAction,
        title: t.palLang,
        run: () => {
          // what is being read stays in view (see Place)
          void this.router.navigate([this.i18n.alternate(other)], {
            fragment: this.i18n.page().kind === 'home' ? this.nav.section() : undefined,
            scroll: 'manual',
          });
        },
      },
      {
        id: 'pet',
        group: t.palAction,
        title: t.petLabel,
        run: () => {
          const count = this.cat.pet();
          this.toast.show(`${t.say[(count - 1) % t.say.length]} · ${t.hPets}: ${count}`);
        },
      },
      {
        id: 'mail',
        group: t.palAction,
        title: t.palMail,
        run: () =>
          void navigator.clipboard
            ?.writeText(SITE.email)
            .then(() => this.toast.show(`${t.copied}: ${SITE.email}`))
            .catch(() => this.nav.go(null, 'contact')),
      },
      {
        id: 'discord',
        group: t.palAction,
        title: `${t.palDiscord} (${SITE.discord})`,
        run: () =>
          void navigator.clipboard
            ?.writeText(SITE.discord)
            .then(() => this.toast.show(`${t.copied}: ${SITE.discord}`))
            .catch(() => this.nav.go(null, 'contact')),
      },
      {
        id: 'github',
        group: t.palAction,
        title: t.palGithub,
        run: () => void window.open(SITE.github, '_blank', 'noopener'),
      },
      {
        id: 'kofi',
        group: t.palAction,
        title: t.palKofi,
        run: () => void window.open(SITE.kofi, '_blank', 'noopener'),
      },
      {
        id: 'legal',
        group: t.palGo,
        title: t.legalNotice,
        run: () => void this.router.navigateByUrl(this.i18n.path({ kind: 'legal' })),
      },
      {
        id: 'privacy',
        group: t.palGo,
        title: t.privacy,
        run: () => void this.router.navigateByUrl(this.i18n.path({ kind: 'privacy' })),
      },
    ];
  });

  /** Commands that contain every typed word, in their title or group. */
  protected readonly results = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    return this.commands().filter((command) => {
      const text = `${command.group} ${command.title}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.control.open() && !dialog.open) {
        this.query.set('');
        this.index.set(0);
        dialog.showModal?.();
      } else if (!this.control.open() && dialog.open) {
        dialog.close();
      }
    });

    // The search field only exists while the palette is open; focus it as it appears.
    effect(() => this.input()?.nativeElement.focus());

    afterNextRender(() => {
      onWindow(
        'keydown',
        (e) => {
          if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.altKey) return;
          e.preventDefault();
          this.control.open.update((open) => !open);
        },
        this.destroyRef,
      );
    });
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.index.set(0);
  }

  protected onKey(event: KeyboardEvent): void {
    const count = this.results().length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!count) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.index.update((i) => (i + step + count) % count);
      this.dialog()
        .nativeElement.querySelector(`#pal-${this.index()}`)
        ?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const command = this.results()[this.index()];
      if (command) this.run(command);
    }
  }

  protected run(command: Command): void {
    // closed right away: it hands the focus back, and the command may move it on
    this.dialog().nativeElement.close();
    this.control.open.set(false);
    command.run();
  }

  /** A click on the dimmed area around the panel closes it. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.control.open.set(false);
  }
}
