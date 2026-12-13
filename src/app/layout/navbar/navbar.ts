import { Component, inject, input, signal } from '@angular/core';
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
    this.languageService.toggle();
  }
}
