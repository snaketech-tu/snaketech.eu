import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../../core/i18n';
import { SITE } from '../../../core/site';

/** Contact: Discord, GitHub and Ko-fi up front, the e-mail address with a copy button, and the footer. */
@Component({
  selector: 'app-contact',
  imports: [RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly i18n = inject(I18n);
  protected readonly site = SITE;
  protected readonly year = new Date().getFullYear();
  protected readonly copied = signal(false);
  protected readonly discordCopied = signal(false);

  private readonly mail = viewChild.required<ElementRef<HTMLElement>>('mail');

  /** Discord has no profile links, so the name is copied for the visitor to search. */
  protected async copyDiscord(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.site.discord);
      this.discordCopied.set(true);
      setTimeout(() => this.discordCopied.set(false), 1600);
    } catch {
      // No clipboard access: the name stays readable on the button.
    }
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.site.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1600);
    } catch {
      // No clipboard access: select the address so it can be copied by hand.
      const range = document.createRange();
      range.selectNodeContents(this.mail().nativeElement);
      const selection = getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }
}
