import {
  ApplicationRef,
  Component,
  DOCUMENT,
  afterNextRender,
  effect,
  inject,
  signal,
} from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LanguageService } from './core/i18n/language.service';
import { SeoService } from './core/seo/seo.service';
import { NavbarComponent } from './layout/navbar/navbar';
import { FooterComponent } from './layout/footer/footer';
import { PortfolioSceneComponent } from './layout/portfolio-scene/portfolio-scene';
import { HeroComponent } from './sections/hero/hero';
import { AboutComponent } from './sections/about/about';
import { Ai } from './sections/ai/ai';
import { SkillsComponent } from './sections/skills/skills';
import { ExperienceComponent } from './sections/experience/experience';
import { EducationComponent } from './sections/education/education';
import { ContactComponent } from './sections/contact/contact';
import { Projects } from './sections/projects/projects';

@Component({
  selector: 'app-root',
  imports: [
    TranslocoModule,
    NavbarComponent,
    HeroComponent,
    AboutComponent,
    Ai,
    SkillsComponent,
    ExperienceComponent,
    EducationComponent,
    Projects,
    ContactComponent,
    FooterComponent,
    PortfolioSceneComponent,
  ],
  templateUrl: './app.html',
})
export class App {
  protected readonly activeSection = signal('top');
  protected readonly languageService = inject(LanguageService);
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);
  private readonly application = inject(ApplicationRef);

  constructor() {
    effect(() => this.seo.update(this.languageService.language()));
    afterNextRender(() => this.alignInitialFragment());
  }

  private alignInitialFragment(): void {
    const view = this.document.defaultView;
    const hash = view?.location.hash;
    if (!view || !hash) return;

    const navigation = view.performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'back_forward') return;

    const pending = new AbortController();
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      view.addEventListener(event, () => pending.abort(), {
        once: true,
        passive: true,
        signal: pending.signal,
      });
    }

    // Translations and web fonts can move the initial anchor after the browser jumps to it.
    void Promise.all([
      this.application.whenStable(),
      this.document.fonts.ready,
    ]).then(() => {
      view.requestAnimationFrame(() => {
        if (!pending.signal.aborted && view.location.hash === hash) {
          const target = this.document.getElementById(hash.slice(1));
          // A project card can already be pinned during hydration. Center
          // the stationary section while keeping the card as the URL target.
          const projects =
            target?.matches('article') && target.closest('#projects');
          if (projects) {
            projects.scrollIntoView({ behavior: 'instant', block: 'center' });
          } else {
            target?.scrollIntoView({ behavior: 'instant' });
          }
        }
        pending.abort();
      });
    });
  }
}
