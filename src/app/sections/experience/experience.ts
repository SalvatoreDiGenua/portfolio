import { Component, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LanguageService } from '../../core/i18n/language.service';
import { EXPERIENCES } from '../../core/profile.data';

@Component({
  selector: 'app-experience',
  imports: [TranslocoModule],
  templateUrl: './experience.html',
  host: { class: 'block' },
})
export class ExperienceComponent {
  protected readonly languageService = inject(LanguageService);
  readonly experiences = EXPERIENCES;
}
