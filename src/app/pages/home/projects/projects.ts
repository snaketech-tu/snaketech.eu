import { Component, afterRenderEffect, computed, inject } from '@angular/core';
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

/** Projects: every project at once, as a grid of cards that each lead to the project's page. */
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
  }

  /** Small labels at the foot of a card: the stack, or "Web app" for a web app without one. */
  protected chips(project: Project): readonly string[] {
    return project.stack ?? (project.webApp ? ['Web App'] : []);
  }
}
