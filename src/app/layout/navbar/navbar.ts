import {
  ApplicationRef,
  Component,
  DOCUMENT,
  inject,
  input,
  signal,
} from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LanguageService } from '../../core/i18n/language.service';

interface NavLink {
  key: string;
  href: string;
}

@Component({
  selector: 'app-navbar',
  imports: [TranslocoModule],
  templateUrl: './navbar.html',
})
export class NavbarComponent {
  private readonly document = inject(DOCUMENT);
  private readonly app = inject(ApplicationRef);
  readonly activeSection = input('top');
  readonly isOpen = signal(false);
  readonly languageService = inject(LanguageService);
  readonly links: NavLink[] = [
    { key: 'nav.about', href: '#about' },
    { key: 'nav.projects', href: '#projects' },
    { key: 'nav.ai', href: '#ai' },
    { key: 'nav.experience', href: '#experience' },
    { key: 'nav.skills', href: '#skills' },
    { key: 'nav.education', href: '#education' },
    { key: 'nav.contact', href: '#contact' },
  ];

  toggleMenu(): void {
    this.isOpen.update((open) => !open);
  }
  closeMenu(): void {
    this.isOpen.set(false);
  }
  closeMenuWithFocus(button: HTMLButtonElement): void {
    if (this.isOpen()) {
      this.closeMenu();
      button.focus();
    }
  }
  toggleLanguage(event: MouseEvent): void {
    if (
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    event.preventDefault();
    // The URL fragment can be stale after scrolling. Measure the active chapter
    // itself, outside its sticky animated sheet, before translated text reflows.
    const chapter = this.document.getElementById(this.activeSection());
    const top = chapter?.getBoundingClientRect().top;
    this.languageService.toggle();
    const view = this.document.defaultView;
    if (!view || !chapter || top === undefined) return;

    const pending = new AbortController();
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      view.addEventListener(type, () => pending.abort(), {
        passive: true,
        signal: pending.signal,
      });
    }
    void this.app.whenStable().then(() => {
      view.requestAnimationFrame(() => {
        if (!pending.signal.aborted && chapter.isConnected) {
          view.scrollBy({
            top: chapter.getBoundingClientRect().top - top,
            behavior: 'instant',
          });
        }
        pending.abort();
      });
    });
  }
}
