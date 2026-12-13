import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-project-preview',
  imports: [TranslocoPipe],
  templateUrl: './project-preview.html',
})
export class ProjectPreview {
  readonly rag = input(false);
}
