import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CatState } from '../core/cat-state';
import { onWindow, prefersReducedMotion } from '../core/motion';

interface Heart {
  id: number;
  /** Horizontal position in percent of the cat's width. */
  x: number;
  /** Sideways drift in pixels while rising. */
  drift: number;
}

/**
 * The mascot: a grey tabby in a tuxedo, standing on two feet, as a vector illustration.
 * Its eyes follow the mouse, it blinks, sways its tail and loves being petted.
 * After enough pets it wears a top hat (see CatState).
 */
@Component({
  selector: 'app-mascot',
  templateUrl: './mascot.html',
  styleUrl: './mascot.scss',
  host: {
    '[style.--lx.px]': 'look().x',
    '[style.--ly.px]': 'look().y',
  },
})
export class Mascot {
  /** Accessible name of the cat button. */
  readonly label = input.required<string>();
  /** Emits the total number of pets after each one. */
  readonly petted = output<number>();

  protected readonly state = inject(CatState);
  protected readonly look = signal({ x: 0, y: 0 });
  protected readonly blinking = signal(false);
  protected readonly happy = signal(false);
  protected readonly hopping = signal(false);
  protected readonly hearts = signal<Heart[]>([]);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private happyTimer?: ReturnType<typeof setTimeout>;
  private heartId = 0;

  constructor() {
    afterNextRender(() => {
      if (prefersReducedMotion()) return;
      this.followPointer();
      this.blinkNowAndThen();
    });
    this.destroyRef.onDestroy(() => clearTimeout(this.happyTimer));
  }

  pet(): void {
    this.happy.set(true);
    clearTimeout(this.happyTimer);
    this.happyTimer = setTimeout(() => this.happy.set(false), 1600);

    // restart the hop even when petted again mid-air
    this.hopping.set(false);
    requestAnimationFrame(() => this.hopping.set(true));

    const fresh = Array.from({ length: 3 }, () => ({
      id: this.heartId++,
      x: 28 + Math.random() * 44,
      drift: (Math.random() - 0.5) * 36,
    }));
    this.hearts.update((hearts) => [...hearts, ...fresh]);

    this.petted.emit(this.state.pet());
  }

  protected removeHeart(id: number): void {
    this.hearts.update((hearts) => hearts.filter((heart) => heart.id !== id));
  }

  /** The pupils turn a little towards the mouse. */
  private followPointer(): void {
    let frame = 0;
    onWindow(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        const { clientX, clientY } = e;
        frame ||= requestAnimationFrame(() => {
          frame = 0;
          const box = this.host.nativeElement.getBoundingClientRect();
          const dx = clientX - (box.left + box.width / 2);
          const dy = clientY - (box.top + box.height * 0.38);
          const distance = Math.hypot(dx, dy) || 1;
          const reach = Math.min(distance / 260, 1);
          this.look.set({
            x: +((dx / distance) * 4 * reach).toFixed(2),
            y: +((dy / distance) * 3 * reach).toFixed(2),
          });
        });
      },
      this.destroyRef,
    );
  }

  private blinkNowAndThen(): void {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(
        () => {
          this.blinking.set(true);
          timer = setTimeout(() => {
            this.blinking.set(false);
            schedule();
          }, 140);
        },
        2600 + Math.random() * 3600,
      );
    };
    schedule();
    this.destroyRef.onDestroy(() => clearTimeout(timer));
  }
}
