import { Injectable, computed, signal } from '@angular/core';
import { store } from './store';

/** Pets needed to unlock the top hat. */
export const HAT_AT = 50;

/** The cat's memory: how often it was petted, kept between visits in the browser. */
@Injectable({ providedIn: 'root' })
export class CatState {
  readonly pets = signal(Number(store.get('pets')) || 0);
  readonly hasHat = computed(() => this.pets() >= HAT_AT);

  pet(): number {
    this.pets.update((n) => n + 1);
    store.set('pets', String(this.pets()));
    return this.pets();
  }
}
