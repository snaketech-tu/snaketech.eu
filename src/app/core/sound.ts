import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { PRESSABLE } from './press';
import { store } from './store';

/** The sounds there are: a tick on hover, confirm, back, a screen change and the cat. */
export type Cue = 'tick' | 'select' | 'back' | 'screen' | 'cat';

/**
 * Menu sounds, the way a game menu ticks and chirps. Off until the visitor turns them on
 * (in the menu or the command palette); the choice is kept in the browser.
 *
 * Every sound is made on the spot with the Web Audio API (oscillators and a burst of
 * noise), so there are no sound files to load. Must be started in the browser.
 */
@Injectable({ providedIn: 'root' })
export class Sound {
  private readonly doc = inject(DOCUMENT);
  readonly enabled = signal(store.get('sound') === 'on');

  private context: AudioContext | null = null;
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private last = { cue: '', at: 0 };

  toggle(): void {
    const on = !this.enabled();
    this.enabled.set(on);
    if (on) store.set('sound', 'on');
    else store.remove('sound');
    // turned on by a click or a key, the browser allows sound now: a chirp confirms it
    if (on) this.play('select');
  }

  /** Hover ticks and press chirps for everything pressable on the site. */
  start(destroyRef: DestroyRef): void {
    let hovered: Element | null = null;
    const over = (event: Event) => {
      const el = event.target instanceof Element ? event.target.closest(PRESSABLE) : null;
      if (el && el !== hovered && (event as PointerEvent).pointerType !== 'touch') {
        this.play('tick');
      }
      hovered = el;
    };
    const focus = (event: Event) => {
      const el = event.target;
      if (el instanceof Element && el.matches(':focus-visible') && el.matches(PRESSABLE)) {
        this.play('tick');
      }
    };
    // things with a sound of their own (the cat) are marked data-quiet
    const click = (event: Event) => {
      const el = event.target instanceof Element ? event.target.closest(PRESSABLE) : null;
      if (el && !el.closest('[data-quiet]')) this.play('select');
    };
    this.doc.addEventListener('pointerover', over, { passive: true });
    this.doc.addEventListener('focusin', focus);
    this.doc.addEventListener('click', click, { passive: true });
    destroyRef.onDestroy(() => {
      this.doc.removeEventListener('pointerover', over);
      this.doc.removeEventListener('focusin', focus);
      this.doc.removeEventListener('click', click);
    });
  }

  play(cue: Cue): void {
    if (!this.enabled()) return;
    const ctx = this.audio();
    if (!ctx || !this.out) return;
    if (ctx.state === 'suspended') {
      // Passive ticks before a gesture are dropped; deliberate cues wait for resume.
      if (cue === 'tick') return;
      void ctx.resume().then(
        () => {
          if (this.enabled() && ctx.state === 'running') this.trigger(ctx, cue);
        },
        () => undefined,
      );
      return;
    }
    if (ctx.state === 'running') this.trigger(ctx, cue);
  }

  private trigger(ctx: AudioContext, cue: Cue): void {
    const now = ctx.currentTime;
    // The same sound twice at once is one sound (a click that a component answers too), and
    // a fast sweep over the grid ticks at a steady pace instead of buzzing.
    if (cue === this.last.cue && now - this.last.at < 0.05) return;
    this.last = { cue, at: now };
    switch (cue) {
      case 'tick':
        this.tone('triangle', 1760, 1760, now, 0.035, 0.05);
        break;
      case 'select':
        this.tone('triangle', 660, 660, now, 0.06, 0.09);
        this.tone('triangle', 990, 990, now + 0.055, 0.09, 0.09);
        break;
      case 'back':
        this.tone('triangle', 880, 880, now, 0.06, 0.08);
        this.tone('triangle', 520, 520, now + 0.055, 0.1, 0.08);
        break;
      case 'screen':
        this.whoosh(now);
        break;
      case 'cat':
        // two short 8-bit chirps
        this.tone('square', 900, 1500, now, 0.07, 0.03);
        this.tone('square', 1100, 1800, now + 0.09, 0.08, 0.03);
        break;
    }
  }

  /** The audio context, made on first use; null while the browser does not allow sound yet. */
  private audio(): AudioContext | null {
    const view = this.doc.defaultView;
    if (!view || typeof view.AudioContext !== 'function') return null;
    if (!this.context) {
      // Wait for a user gesture before creating the context, so passive hover never logs a
      // browser autoplay warning.
      if (view.navigator.userActivation && !view.navigator.userActivation.hasBeenActive) {
        return null;
      }
      this.context = new view.AudioContext();
      this.out = this.context.createGain();
      this.out.gain.value = 0.8;
      this.out.connect(this.context.destination);
    }
    return this.context;
  }

  /** One tone with a short attack and a quick fall, gliding from one pitch to another. */
  private tone(
    type: OscillatorType,
    from: number,
    to: number,
    at: number,
    length: number,
    volume: number,
  ): void {
    const ctx = this.context!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(this.out!);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  /** A soft rush of air for a screen change: noise through a filter that sweeps upwards. */
  private whoosh(at: number): void {
    const ctx = this.context!;
    if (!this.noise) {
      this.noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.6), ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(380, at);
    filter.frequency.exponentialRampToValueAtTime(2600, at + 0.45);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.07, at + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.55);
    source.connect(filter).connect(gain).connect(this.out!);
    source.start(at);
    source.stop(at + 0.6);
  }
}
