import { Component, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LanguageService } from '../../core/i18n/language.service';
import { AGENTIC_RAG, SKILLS } from '../../core/profile.data';

@Component({
  selector: 'app-skills',
  imports: [TranslocoModule],
  templateUrl: './skills.html',
})
export class SkillsComponent {
  protected readonly languageService = inject(LanguageService);
  readonly skillGroups = SKILLS;
  readonly upcoming = AGENTIC_RAG;
}
