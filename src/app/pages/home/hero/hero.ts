import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CatState, HAT_AT } from '../../../core/cat-state';
import { I18n } from '../../../core/i18n';
import { Keys } from '../../../core/keys';
import { onWindow, prefersReducedMotion } from '../../../core/motion';
import { Nav } from '../../../core/nav';
import { Sound } from '../../../core/sound';
import { totalDownloads } from '../../../core/stats';
import { Toast } from '../../../core/toast';
import { PixelCat } from '../../../shared/pixel-cat';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

/** Home: the mascot, the wordmark and two ways onward. */
@Component({
  selector: 'app-hero',
  imports: [PixelCat],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly i18n = inject(I18n);
  protected readonly nav = inject(Nav);
  protected readonly keys = inject(Keys);

  protected readonly downloads = computed(() =>
    new Intl.NumberFormat(this.i18n.lang()).format(totalDownloads()),
  );

  protected readonly pets = inject(CatState).pets;
  protected readonly bubble = signal('');
  protected readonly bubbleOn = signal(false);
  protected readonly clock = signal('--:--');

  private readonly cat = viewChild.required(PixelCat);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toast = inject(Toast);
  private readonly sound = inject(Sound);
  private bubbleTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      this.startClock();
      this.startParallax();
      this.listenForCheatCode();
    });
  }

  protected onPet(count: number): void {
    this.sound.play('cat');
    const lines = this.i18n.t().say;
    if (count === HAT_AT) this.toast.show(this.i18n.t().unlockHat, 4200);
    this.bubble.set(lines[(count - 1) % lines.length]);
    this.bubbleOn.set(true);
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => this.bubbleOn.set(false), 1500);
  }

  /** Local time in Germany (Berlin's time zone). */
  private startClock(): void {
    const format = new Intl.DateTimeFormat('de-DE', {
      timeZone: 'Europe/Berlin',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const tick = () => this.clock.set(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 15000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  /** Background shapes drift against the mouse; deeper layers move further. */
  private startParallax(): void {
    if (prefersReducedMotion()) return;
    const layers = [...this.host.nativeElement.querySelectorAll<SVGGElement>('[data-depth]')];
    let frame = 0;
    let mx = 0;
    let my = 0;
    onWindow(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        mx = e.clientX / innerWidth - 0.5;
        my = e.clientY / innerHeight - 0.5;
        frame ||= requestAnimationFrame(() => {
          frame = 0;
          for (const layer of layers) {
            const depth = Number(layer.dataset['depth']);
            layer.style.transform = `translate(${(-mx * depth).toFixed(1)}px,${(-my * depth).toFixed(1)}px)`;
          }
        });
      },
      this.destroyRef,
    );
  }

  /** Easter egg: the Konami code pets the cat six times. */
  private listenForCheatCode(): void {
    let step = 0;
    onWindow(
      'keydown',
      (e) => {
        step = e.key === KONAMI[step] ? step + 1 : e.key === KONAMI[0] ? 1 : 0;
        if (step < KONAMI.length) return;
        step = 0;
        for (let i = 0; i < 6; i++) setTimeout(() => this.cat().pet(), i * 220);
        this.toast.show(this.i18n.t().cheat);
      },
      this.destroyRef,
    );
  }
}
