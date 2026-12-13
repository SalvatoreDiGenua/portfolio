import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { LanguageService } from '../../core/i18n/language.service';
import { AGENTIC_RAG, AI_TOOL_GROUPS } from '../../core/profile.data';

@Component({
  selector: 'app-ai',
  imports: [TranslocoPipe],
  templateUrl: './ai.html',
  host: { class: 'block' },
})
export class Ai {
  protected readonly languageService = inject(LanguageService);
  readonly project = AGENTIC_RAG;
  readonly toolGroups = AI_TOOL_GROUPS;
}
