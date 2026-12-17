import { gsap } from 'gsap';
import type { SceneStop } from './computer-world';

const clamp = gsap.utils.clamp(0, 1);
type Chapter = Exclude<SceneStop, 'top'>;
interface Point {
  x: number;
  y: number;
  z: number;
}

// Start on the visible part of each flight. The SSD and GPU enter from
// opposite sides. The RAM follows the second stick and the case seats early.
const arrivals = {
  about: {
    start: 0.43,
    title: { scale: 1.18, rotationX: 24 },
    rows: { y: 22 },
  },
  projects: {
    start: 0.45,
    title: { scale: 0.88, rotationY: -30 },
    rows: { x: '-4vw', stagger: 0 },
  },
  ai: {
    start: 0.53,
    title: { scale: 0.88, rotationY: 30 },
    rows: { x: '4vw' },
  },
  experience: {
    start: 0.52,
    title: { scale: 0.94, y: -8, rotationX: 28 },
    rows: {
      y: -24,
      // Dates and roles seat in pairs, like the two DIMMs.
      stagger: (i: number) => (i % 2) * 0.12 + Math.floor(i / 2) * 0.04,
    },
  },
  skills: {
    start: 0.47,
    title: { rotation: -5, scale: 0.74, y: 24 },
    rows: { y: -16 },
  },
  education: {
    start: 0.56,
    title: { y: 42, rotationX: -26 },
    rows: { y: 32 },
  },
  contact: {
    start: 0.62,
    title: { scale: 0.72, y: 18 },
    rows: { y: 16 },
  },
} satisfies Record<
  Chapter,
  { start: number; title: gsap.TweenVars; rows: gsap.TweenVars }
>;

function createChapter(frame: HTMLElement) {
  const id = frame.id as Chapter;
  const sheet = frame.querySelector<HTMLElement>('.scene-sheet')!;
  const heading = sheet.querySelector<HTMLElement>('.portfolio-heading')!;
  const label = heading.querySelector<HTMLElement>('.part-name')!;
  const title = heading.querySelector('h2')!;
  const rows = sheet.querySelectorAll(
    id === 'experience'
      ? '.career-step > div'
      : '.portfolio-heading > p, .portfolio-content > *',
  );
  const motion = arrivals[id];
  const sequence = gsap.timeline({
    paused: true,
    defaults: { ease: 'power2.out' },
  });

  // One unit for insertion and one for departure. Leave the text completely
  // still between the two while the reader scrolls through longer sections.
  sequence.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.23 }, 0);
  sequence.from(label, { opacity: 0, scale: 0.75, duration: 0.23 }, 0.1);
  sequence.from(
    title,
    {
      ...motion.title,
      transformPerspective: 780,
      opacity: 0,
      duration: 0.48,
    },
    0.19,
  );
  sequence.from(
    rows,
    {
      opacity: 0,
      duration: 0.38,
      stagger: { amount: 0.19 },
      ...motion.rows,
    },
    0.35,
  );
  const control = sheet.querySelector('.fan-toggle');
  if (control)
    sequence.from(control, { opacity: 0, scale: 0.75, duration: 0.31 }, 0.53);
  sequence.to(
    sheet,
    {
      opacity: 0,
      y: '-5svh',
      scale: 0.97,
      duration: 1,
      ease: 'power1.inOut',
    },
    1,
  );
  sheet.style.pointerEvents = 'none';
  return {
    id,
    sheet,
    heading,
    label,
    sequence,
    start: motion.start,
    labelY: 0,
    maxDrift: 0,
  };
}

// A single, short-lived circuit trace connects the projected part to its
// label. All coordinates use CSS pixels, independent of the WebGL pixel budget.
function createTrace(main: HTMLElement) {
  const link = main.querySelector<SVGSVGElement>('.assembly-link')!;
  const path = link.querySelector('path')!;
  const pin = link.querySelector('g')!;
  return {
    hide() {
      if (link.style.opacity) link.style.removeProperty('opacity');
    },
    draw(
      x: number,
      y: number,
      tx: number,
      ty: number,
      progress: number,
      edge: number,
    ) {
      const gap = ty - y;
      const opacity =
        clamp(edge / 22) *
        clamp((gap - 6) / 35) *
        clamp(progress * 10) *
        clamp((1 - progress) * 5);
      if (!opacity) return this.hide();
      const dx = tx - x;
      const bend = Math.min(Math.abs(dx), gap * 0.55);
      const mid = y + (gap - bend) * 0.48;
      const corner = x + Math.sign(dx) * bend;
      pin.setAttribute('transform', `translate(${x} ${y})`);
      path.setAttribute(
        'd',
        `M${x},${y} V${mid} L${corner},${mid + bend} H${tx} V${ty}`,
      );
      path.style.strokeDashoffset = String(1 - clamp(progress / 0.24));
      link.style.opacity = String(opacity);
    },
  };
}

export function createChapters(main: HTMLElement) {
  const chapters = Array.from(
    main.querySelectorAll<HTMLElement>('.scene-frame'),
    createChapter,
  );
  const trace = createTrace(main);
  let tracking: ReturnType<typeof createChapter> | undefined;
  let width = 0;
  let height = 0;
  const projects = main.querySelector<HTMLElement>('.project-list')!;
  const cards = Array.from(projects.querySelectorAll('article'));
  const hero = main.querySelector<HTMLElement>('.hero-copy')!;
  const leave = gsap.fromTo(
    hero,
    { opacity: 1, scale: 1, y: 0 },
    {
      opacity: 0,
      scale: 0.92,
      y: -65,
      paused: true,
      duration: 1,
      ease: 'power1.inOut',
    },
  );

  function resetTracking() {
    if (!tracking) return;
    tracking.sheet.style.removeProperty('translate');
    tracking.heading.style.removeProperty('translate');
    tracking = undefined;
    trace.hide();
  }

  return {
    resize(w: number, h: number) {
      width = w;
      height = h;
      for (const chapter of chapters) {
        const { heading, label } = chapter;
        chapter.labelY = heading.offsetTop + label.offsetTop;
        chapter.maxDrift = Math.max(
          0,
          Math.min(width * 0.17, (width - heading.offsetWidth) / 2 - 12),
        );
      }
      // A long section must scroll all the way to its last line before sticking.
      const overflow = chapters.map(({ sheet }) =>
        Math.max(0, sheet.offsetHeight - height),
      );
      // A fragment can arrive from either side of the sticky chapter.
      // Keep native hash navigation within the readable part of the frame,
      // including when another project's details have changed its height.
      const listTop = projects.offsetTop;
      const offsets = cards.map((card) => listTop + card.offsetTop);
      cards.forEach((card, i) =>
        card.style.setProperty('--project-top', offsets[i] + 'px'),
      );
      chapters.forEach(({ sheet }, i) =>
        sheet.style.setProperty(
          '--sheet-top',
          'calc(var(--nav-height) - ' + overflow[i] + 'px)',
        ),
      );
    },
    render(index: number, travel: number, nextTop: number, point?: Point) {
      const entry = index === 0 ? travel : 1;
      leave.progress(clamp(entry / 0.34));
      hero.style.pointerEvents = entry > 0.24 ? 'none' : '';
      const active = chapters[index];
      const incoming = active
        ? clamp((travel - active.start) / (1 - active.start))
        : 0;
      const departure = active ? clamp((travel - 0.14) / 0.32) : 0;

      // Each frame follows the preceding stop. Seeking all seven paused
      // timelines also handles reversing direction and jumping several stops.
      chapters.forEach(({ sequence, sheet, id }, i) => {
        let time = 0;
        if (i < index - 1) time = 2;
        else if (i === index - 1) time = 1 + departure;
        else if (i === index) time = incoming;
        if (sequence.time() === time) return;
        if (id === 'experience') sheet.classList.toggle('departed', time === 2);
        if (id === 'projects') projects.classList.toggle('leaving', time > 1);
        sheet.style.pointerEvents = time < 0.66 || time > 1.42 ? 'none' : '';
        sequence.time(time);
      });

      if (tracking !== active) resetTracking();
      if (!active || !incoming || !point || Math.abs(point.z) > 1)
        return resetTracking();
      tracking = active;
      // Let the heading follow the hardware into frame. Its drift and the
      // scroll offset both reach zero at the exact assembly stop.
      const x = (1 + point.x) * width * 0.5;
      const y = (1 - point.y) * height * 0.5;
      const shift = -Math.max(0, nextTop - 16) * 0.32;
      const limit = active.maxDrift;
      const drift =
        gsap.utils.clamp(-limit, limit, x - width / 2) * (1 - incoming) ** 2;
      active.sheet.style.translate = `0 ${shift}px`;
      active.heading.style.translate = `${drift}px 0`;
      trace.draw(
        x,
        y,
        width / 2 + drift,
        nextTop + shift + active.labelY - 10,
        incoming,
        Math.min(x, width - x, y, height - y),
      );
    },
    dispose() {
      resetTracking();
      leave.revert();
      projects.classList.remove('leaving');
      cards.forEach((card) => card.style.removeProperty('--project-top'));
      hero.style.removeProperty('pointer-events');
      chapters.forEach(({ sequence, sheet }) => {
        sequence.revert();
        sheet.classList.remove('departed');
        sheet.style.removeProperty('pointer-events');
        sheet.style.removeProperty('--sheet-top');
      });
    },
  };
}
