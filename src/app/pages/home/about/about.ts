import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { I18n } from '../../../core/i18n';
import { animate, fitCanvas, onWindow } from '../../../core/motion';
import { PROJECTS } from '../../../core/projects';
import { SITE } from '../../../core/site';
import { AZURE_RGB } from '../../../core/theme';

const PARTICLES = 2200;

interface Particle {
  u: number;
  v: number;
  r: number;
  s: number;
}

/** What the day job runs on; it has no project entry of its own. */
const DAY_JOB = ['Spring Framework', 'Kubernetes', 'Docker'];

/**
 * Every technology of the projects, with the projects that use it. Technologies used by
 * exactly the same projects share a row ("C++ · NVAPI · ADLX"), so the list stays short.
 */
function techStack(): { name: string; projects: string }[] {
  const byTech = new Map<string, string[]>();
  for (const project of PROJECTS)
    for (const tech of project.stack ?? [])
      byTech.set(tech, [...(byTech.get(tech) ?? []), project.name]);

  const byProjects = new Map<string, string[]>();
  for (const [tech, projects] of byTech) {
    const key = projects.join(' · ');
    byProjects.set(key, [...(byProjects.get(key) ?? []), tech]);
  }
  return [...byProjects].map(([projects, techs]) => ({ name: techs.join(' · '), projects }));
}

/** About: a black section with a slowly turning particle cloud, a short bio and the tech stack. */
@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  /** Technologies taken from the projects, no invented scores. */
  protected readonly techs = techStack();
  protected readonly dayJob = DAY_JOB.join(' · ');

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('orb');
  private readonly destroyRef = inject(DestroyRef);
  /** 1 while the pointer is on the tech list, 0 otherwise: the cloud eases towards it. */
  private charge = 0;

  constructor() {
    afterNextRender(() => this.startCloud());
  }

  /** Hovering the tech list powers the cloud up, like a menu entry lighting up its preview. */
  protected setCharge(event: PointerEvent, on: boolean): void {
    if (event.pointerType === 'touch') return;
    this.charge = on ? 1 : 0;
  }

  /** A rounded-square torus of points, rotated in 3D and tilted by the mouse. */
  private startCloud(): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let t = 0;
    let energy = 0;
    let mx = 0;
    let my = 0;
    onWindow(
      'pointermove',
      (e) => {
        mx = e.clientX / innerWidth - 0.5;
        my = e.clientY / innerHeight - 0.5;
      },
      this.destroyRef,
    );
    fitCanvas(canvas, ctx);

    const squareCos = (a: number) => Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.55);
    const squareSin = (a: number) => Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.55);
    const points: Particle[] = Array.from({ length: PARTICLES }, () => ({
      u: Math.random() * 6.283,
      v: Math.random() * 6.283,
      r: 0.24 * Math.sqrt(Math.random()),
      s: Math.random(),
    }));

    const loop = animate(
      canvas,
      () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const radius = Math.min(w, h) * 0.3;
        ctx.clearRect(0, 0, w, h);
        // eases towards the charge, so the cloud spins up and calms down instead of jumping
        energy += (this.charge - energy) * 0.05;
        const azure = 0.9 - 0.3 * energy;

        const ay = t * 0.0035 + mx * 0.8;
        const ax = 0.75 + my * 0.5;
        const az = t * 0.0012;
        const [cy, sy, cx, sx, cz, sz] = [
          Math.cos(ay),
          Math.sin(ay),
          Math.cos(ax),
          Math.sin(ax),
          Math.cos(az),
          Math.sin(az),
        ];

        for (const p of points) {
          const k = 1 + p.r * Math.cos(p.v + t * 0.01 * p.s);
          const x = squareCos(p.u) * k;
          const y = squareSin(p.u) * k;
          const z = p.r * Math.sin(p.v + t * 0.01 * p.s);
          const x1 = x * cz - y * sz;
          const y1 = x * sz + y * cz;
          const y2 = y1 * cx - z * sx;
          const z2 = y1 * sx + z * cx;
          const x3 = x1 * cy + z2 * sy;
          const z3 = -x1 * sy + z2 * cy;
          const perspective = 2.6 / (2.6 + z3);
          const depth = (1 - z3) / 2;
          const px = w / 2 + x3 * radius * perspective;
          const py = h / 2 + y2 * radius * perspective;
          const size = (0.7 + 1.3 * depth) * perspective;

          ctx.fillStyle =
            p.s > azure
              ? `rgba(${AZURE_RGB},${0.3 + 0.6 * depth})`
              : `rgba(255,255,255,${0.1 + 0.62 * depth})`;
          ctx.fillRect(px, py, size, size);
          if (p.s > 0.96) {
            ctx.fillStyle = `rgba(255,255,255,${0.04 + 0.1 * depth})`;
            ctx.fillRect(px, 0, 0.6, py);
          }
        }
        t += 1 + 2.5 * energy;
      },
      this.destroyRef,
    );
    onWindow(
      'resize',
      () => {
        fitCanvas(canvas, ctx);
        loop.redraw();
      },
      this.destroyRef,
    );
  }
}
