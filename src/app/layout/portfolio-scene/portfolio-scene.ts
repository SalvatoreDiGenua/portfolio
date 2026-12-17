import {
  afterRenderEffect,
  Component,
  type EffectCleanupRegisterFn,
  ElementRef,
  inject,
  NgZone,
  output,
  viewChild,
} from '@angular/core';
import type { createChapters } from './chapter-motion';
import type { createComputerWorld, SceneStop } from './computer-world';

@Component({
  selector: 'app-portfolio-scene',
  template: `
    <main #scene id="main-content" class="portfolio-scene" tabindex="-1">
      <div #stage class="portfolio-stage" aria-hidden="true">
        <canvas #canvas></canvas>
        <picture>
          <source
            media="(max-aspect-ratio: 3/5)"
            srcset="/illustrations/assembly/top-portrait.jpg"
          />
          <img
            src="/illustrations/assembly/top.jpg"
            width="1280"
            height="728"
            alt=""
            loading="lazy"
          />
        </picture>
      </div>
      <svg class="assembly-link" aria-hidden="true" focusable="false">
        <path pathLength="1" stroke-dasharray="1" />
        <g>
          <circle r="8" fill="#060a0e" fill-opacity=".72" stroke-opacity=".8" />
          <circle r="3" fill="currentColor" />
        </g>
      </svg>
      <ng-content />
    </main>
  `,
  styleUrl: './portfolio-scene.css',
})
export class PortfolioSceneComponent {
  readonly activeSectionChange = output<string>();
  private readonly zone = inject(NgZone);
  private readonly scene = viewChild.required<ElementRef<HTMLElement>>('scene');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private fansPaused = false;
  private refresh?: () => void;

  setFanPause(paused: boolean) {
    this.fansPaused = paused;
    this.zone.runOutsideAngular(() => this.refresh?.());
  }

  constructor() {
    // Reconnect if Angular replaces the canvas during a live style update.
    afterRenderEffect((onCleanup) =>
      this.zone.runOutsideAngular(() => this.connectScene(onCleanup)),
    );
  }

  private connectScene(onCleanup: EffectCleanupRegisterFn): void {
    const main = this.scene().nativeElement;
    const stage = this.stage().nativeElement;
    const canvas = this.canvas().nativeElement;
    const viewport = main.ownerDocument.defaultView;
    if (!viewport) return;

    const stops = Array.from(
      main.querySelectorAll<HTMLElement>('[data-scene-stop]'),
      (element) => ({
        element,
        section: element.dataset['sceneStop'] as SceneStop,
      }),
    );
    if (stops.length < 2) return;
    let contactHeading: HTMLElement | null = null;
    const motion = viewport.matchMedia('(prefers-reduced-motion: reduce)');
    const lifetime = new AbortController();
    const { signal } = lifetime;
    let world: ReturnType<typeof createComputerWorld> | undefined;
    let chapters: ReturnType<typeof createChapters> | undefined;
    let generation = 0;
    let frame = 0;
    let activeSection = '';
    let pointerX = 0;
    let pointerY = 0;

    const draw = () => {
      frame = 0;
      const bounds = main.getBoundingClientRect();
      const stageTop = parseFloat(viewport.getComputedStyle(stage).top) || 0;
      const anchors = stops.map(
        ({ element }) => element.getBoundingClientRect().top,
      );
      const last = anchors.length - 1;
      const readingLine = stageTop + 16;
      // The footer takes space from the last shot. Measure against the
      // untransformed heading so the entire case stays above the copy.
      // Hydration can replace the server-rendered heading after setup.
      if (!contactHeading?.isConnected) {
        contactHeading = main.querySelector<HTMLElement>(
          '#contact .portfolio-heading',
        );
      }
      const height = stage.clientHeight;
      const offset = anchors[last] - stageTop;
      const displayHeight =
        (contactHeading?.offsetTop ?? height * 0.6) +
        offset -
        Math.max(0, offset - 16) * 0.28;
      // The final section can be shorter than the viewport, particularly on mobile.
      const remaining =
        main.ownerDocument.documentElement.scrollHeight -
        viewport.innerHeight -
        viewport.scrollY;
      anchors[last] = Math.min(
        anchors[last],
        readingLine + Math.max(0, remaining),
      );
      let index = 0;
      for (const [stopIndex, top] of anchors.entries()) {
        if (top <= readingLine) index = stopIndex;
      }
      const next = Math.min(index + 1, last);
      const current =
        stops[anchors[next] < stageTop + height * 0.48 ? next : index].section;
      if (current !== activeSection) {
        activeSection = current;
        this.zone.run(() => this.activeSectionChange.emit(current));
      }

      if (
        !world ||
        bounds.bottom <= stageTop ||
        bounds.top >= viewport.innerHeight
      )
        return;
      const distance = Math.max(1, anchors[next] - anchors[index]);
      const travel = index ? Math.min(distance, height * 1.12) : distance;
      const position = Math.max(
        0,
        Math.min(1, (readingLine - anchors[next] + travel) / travel),
      );
      const readProgress = Math.max(
        0,
        Math.min(1, (readingLine - anchors[index]) / distance),
      );
      const cameraProgress = index
        ? position
        : Math.max(0, (stageTop - anchors[0]) / (distance - 16));
      stage.style.setProperty(
        '--scene-progress',
        String((index + readProgress) / last),
      );
      const anchor = world.render(
        stops[index].section,
        stops[next].section,
        cameraProgress,
        pointerX,
        pointerY,
        readProgress,
        this.fansPaused,
        displayHeight / height,
      );
      chapters?.render(index, cameraProgress, anchors[next] - stageTop, anchor);
    };

    const scheduleDraw = () => {
      if (!frame) frame = viewport.requestAnimationFrame(draw);
    };
    this.refresh = scheduleDraw;
    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (world && clientWidth && clientHeight) {
        chapters?.resize(clientWidth, clientHeight);
        world.resize(clientWidth, clientHeight, viewport.devicePixelRatio || 1);
      }
      scheduleDraw();
    };
    const release = () => {
      chapters?.dispose();
      chapters = undefined;
      world?.dispose();
      world = undefined;
      main.classList.remove('has-portfolio-world');
      stage.style.removeProperty('--scene-progress');
    };
    const updateMotion = async () => {
      const request = ++generation;
      release();
      main.classList.toggle('static-portfolio', motion.matches);
      if (motion.matches) return;

      try {
        const [{ createComputerWorld }, { createChapters }] = await Promise.all(
          [import('./computer-world'), import('./chapter-motion')],
        );
        if (signal.aborted || request !== generation) return;
        world = createComputerWorld(canvas);
        main.classList.add('has-portfolio-world');
        chapters = createChapters(main);
        resize();
      } catch {
        release();
        main.classList.add('static-portfolio');
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    stops.forEach(({ element }) => observer.observe(element));
    viewport.addEventListener('scroll', scheduleDraw, {
      passive: true,
      signal,
    });
    motion.addEventListener('change', () => void updateMotion(), { signal });
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault();
        release();
        main.classList.add('static-portfolio');
      },
      { signal },
    );
    canvas.addEventListener('webglcontextrestored', () => void updateMotion(), {
      signal,
    });
    main.addEventListener(
      'focusin',
      (event) => {
        if (
          !chapters ||
          !(event.target instanceof HTMLElement) ||
          !event.target.matches(':focus-visible')
        )
          return;
        const frame = event.target.closest<HTMLElement>('.scene-frame');
        const sheet = frame?.querySelector<HTMLElement>('.scene-sheet');
        if (event.target.closest('.hero-copy'))
          main.scrollIntoView({ behavior: 'instant' });
        if (frame && sheet?.style.pointerEvents === 'none')
          frame.scrollIntoView({ behavior: 'instant' });
      },
      { signal },
    );
    main.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        pointerX = (event.clientX / viewport.innerWidth) * 2 - 1;
        pointerY = (event.clientY / viewport.innerHeight) * 2 - 1;
        scheduleDraw();
      },
      { passive: true, signal },
    );
    main.addEventListener(
      'pointerleave',
      () => {
        pointerX = 0;
        pointerY = 0;
        scheduleDraw();
      },
      { signal },
    );

    onCleanup(() => {
      this.refresh = undefined;
      lifetime.abort();
      observer.disconnect();
      viewport.cancelAnimationFrame(frame);
      release();
    });
    scheduleDraw();
    void updateMotion();
  }
}
