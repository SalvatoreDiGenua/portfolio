import { gsap } from 'gsap';

const clamp = gsap.utils.clamp(0, 1);

// The native scroll position drives both the scene and these paused timelines.
// Measure the untransformed frame, never the animated sheet inside it.
export function createChapters(main: HTMLElement) {
  const chapters = Array.from(
    main.querySelectorAll<HTMLElement>('.scene-frame'),
    (frame) => {
      const sheet = frame.querySelector<HTMLElement>('.scene-sheet')!;
      const title = sheet.querySelector('h2')!;
      const label = sheet.querySelector('.part-name')!;
      const rows = sheet.querySelectorAll(
        '.portfolio-heading > p, .portfolio-content > *',
      );
      const sequence = gsap.timeline({ paused: true });
      // Counter a little of the native scroll while the component settles.
      sequence.fromTo(
        sheet,
        { y: '-15svh' },
        { y: '0svh', duration: 1, ease: 'none' },
        0,
      );
      sequence.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.14 }, 0);
      sequence.fromTo(
        label,
        { scaleX: 0.35, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.3, ease: 'power2.out' },
        0,
      );
      sequence.fromTo(
        title,
        { y: 16, clipPath: 'inset(0 0 100% 0)' },
        {
          y: 0,
          clipPath: 'inset(0% 0% -12% 0%)',
          duration: 0.43,
          ease: 'power2.out',
        },
        0.07,
      );
      sequence.fromTo(
        rows,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: { amount: sheet.closest('#projects') ? 0 : 0.24 },
          ease: 'power2.out',
        },
        0.22,
      );
      sequence.to(
        sheet,
        { opacity: 0, y: '-5svh', duration: 1, ease: 'power2.inOut' },
        1,
      );
      sheet.style.pointerEvents = 'none';
      return { frame, sheet, sequence };
    },
  );
  const projects = main.querySelector<HTMLElement>('.project-list')!;
  const cards = Array.from(projects.querySelectorAll('article'));
  const hero = main.querySelector<HTMLElement>('.hero-copy')!;
  const leave = gsap.fromTo(
    hero,
    { opacity: 1, scale: 1, y: 0 },
    {
      opacity: 0,
      scale: 1.1,
      y: -65,
      paused: true,
      duration: 1,
      ease: 'power1.inOut',
    },
  );

  return {
    resize(height: number) {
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
    render(top: number, height: number, entry: number) {
      const positions = chapters.map(({ frame }) =>
        frame.getBoundingClientRect(),
      );
      leave.progress(clamp(entry / 0.29));
      hero.style.pointerEvents = entry > 0.21 ? 'none' : '';
      chapters.forEach(({ frame, sheet, sequence }, index) => {
        const rect = positions[index];
        const arrive = clamp(1 - (rect.top - top - 16) / (0.61 * height));
        const depart =
          index === chapters.length - 1
            ? 0
            : clamp((top + height - rect.bottom) / (0.43 * height));
        const progress = arrive + depart;
        if (progress === sequence.time()) return;
        if (frame.id === 'projects')
          projects.classList.toggle('leaving', depart > 0);
        sheet.style.pointerEvents =
          progress < 0.53 || progress > 1.46 ? 'none' : '';
        sequence.time(progress);
      });
    },
    dispose() {
      leave.revert();
      projects.classList.remove('leaving');
      cards.forEach((card) => card.style.removeProperty('--project-top'));
      hero.style.removeProperty('pointer-events');
      chapters.forEach(({ sequence, sheet }) => {
        sequence.revert();
        sheet.style.removeProperty('pointer-events');
        sheet.style.removeProperty('--sheet-top');
      });
    },
  };
}
