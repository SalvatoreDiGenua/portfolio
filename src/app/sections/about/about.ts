import { Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { EXPERIENCES, PROFILE } from '../../core/profile.data';

@Component({
  selector: 'app-about',
  imports: [TranslocoModule],
  templateUrl: './about.html',
})
export class AboutComponent {
  readonly profile = PROFILE;
  readonly stats = [
    { value: '2019', key: 'about.since' },
    { value: EXPERIENCES.length, key: 'about.companies' },
    { value: '10+', key: 'about.technologies' },
  ];
}
