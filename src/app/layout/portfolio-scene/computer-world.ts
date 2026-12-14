import {
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { buildComputer } from './hardware';
import { createStudio } from './studio';

// Target, distance, horizontal and vertical viewing angle and roll.
// Framing shifts vertically to leave space for the text as the part seats.
const shots = {
  top: [-0.67, 1.92, 1.28, 8.75, -0.49, -0.77, -0.12],
  about: [-0.67, 1.92, 0.68, 6.9, 0.37, 0.48, -0.14],
  projects: [-0.47, -0.66, 0.47, 8.5, -0.35, 0.49, 0.11],
  ai: [-0.17, -2.24, 2.95, 10.1, 0.48, 0.35, -0.1],
  experience: [2.17, 2, 1.62, 9.2, -0.68, 0.64, 0.34],
  skills: [-0.67, 1.92, 2.2, 8.5, 0.51, 0.51, -0.1],
  education: [0, -5.56, 2.6, 12.5, -0.56, 0.36, 0.065],
  contact: [1.35, -0.06, 1.94, 34, 0.62, 0.022, 0],
} as const;
export type SceneStop = keyof typeof shots;
const stops = Object.keys(shots) as SceneStop[];
const lastStep = stops.indexOf('contact');
const seated = lastStep - 0.26;
const smooth = MathUtils.smoothstep;
const mix = MathUtils.lerp;

export function createComputerWorld(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 145);
  camera.layers.enable(1);
  const studio = createStudio(renderer, scene);
  const material = studio.material;
  const pc = buildComputer(material, studio.glass);
  pc.cpu.add(studio.rim);
  scene.add(pc.root);

  // Each component has a permanent landing transform. The flight is derived
  // from scroll alone, including after an anchor jump or a direction change.
  function flight(
    mesh: Mesh,
    stop: SceneStop,
    x: number,
    y: number,
    z: number,
    tilt: number,
    delay = 0,
  ) {
    const rest = mesh.position.clone();
    const end = stops.indexOf(stop);
    return (clock: number) => {
      const lift =
        1 - smooth(clock, end - 1 + delay, stop === 'contact' ? seated : end);
      mesh.visible = lift < 1 || stop === 'about';
      // Finish the last part of the insertion along the socket normal.
      const offset = stop === 'education' ? lift : lift * lift;
      mesh.position.set(
        rest.x + x * offset,
        rest.y + y * offset,
        rest.z + z * lift,
      );
      mesh.rotation.set(
        tilt * offset,
        0,
        stop === 'contact' ? 0 : -0.16 * offset,
      );
    };
  }
  const assemble = [
    flight(pc.cpu, 'about', 0, 0, 2.28, 0.04),
    flight(pc.ssd, 'projects', -8, 3, 6, 0.45),
    flight(pc.gpu, 'ai', 11, -3, 8, -0.52),
    flight(pc.ram[0], 'experience', -4, 9, 7, 0.35),
    flight(pc.ram[1], 'experience', -4, 9, 7, 0.35, 0.15),
    flight(pc.sink, 'skills', 0, 9, 7, 0.36),
    flight(pc.psu, 'education', -3, -12, -2, -0.1),
    flight(pc.frame, 'contact', 0, -33, -29, 0),
    (clock: number) => {
      // Slide the power supply behind the back tray before closing the case.
      pc.psu.position.z -= 4.5 * smooth(clock, lastStep - 1, lastStep - 0.54);
      pc.psu.position.y +=
        1.17 * smooth(clock, lastStep - 0.73, lastStep - 0.39);
    },
  ];
  // The rotors have a time base independent of the scroll. Once assembled
  // only the rotors need updates. No scroll/layout reads in this loop.
  let animation = 0;
  let previousTime = 0;
  let elapsed = 0;
  let assembled = false;
  let paused = false;
  function tick(now: number) {
    animation = 0;
    const dt = Math.min(0.067, Math.max(0, (now - previousTime) / 1000));
    previousTime = now;
    elapsed += dt;
    studio.illuminate(smooth(elapsed, 0.12, 0.85));
    if (!paused) {
      const speed = smooth(elapsed, 0.24, 1.8);
      pc.fans.forEach((rotor, i) => {
        const rate = i < 2 ? 2.9 : i === 2 ? 3.5 : 2.26 + (i % 3) * 0.06;
        rotor.rotation.z -= dt * rate * speed;
      });
    }
    renderer.render(scene, camera);
    if (!paused || elapsed < 0.86) animation = requestAnimationFrame(tick);
  }
  function updatePower(ready: boolean, stopFans: boolean) {
    paused = stopFans;
    if (!ready) {
      cancelAnimationFrame(animation);
      animation = 0;
      elapsed = 0;
      studio.illuminate(0);
    } else if (!animation && (!paused || !assembled)) {
      previousTime = performance.now();
      animation = requestAnimationFrame(tick);
    }
    assembled = ready;
  }
  const target = new Vector3();
  // Contact points in each part's local coordinates. Project just the moving
  // component so its callout follows the same flight, camera roll and parallax.
  const contacts = {
    about: [pc.cpu, -0.52, -0.48, 0.36],
    projects: [pc.ssd, -1.55, 0, 0.22],
    ai: [pc.gpu, 0.51, 0.84, 0.76],
    experience: [pc.ram[1], 0, -0.85, 1.79],
    skills: [pc.sink, 0, 0, 1.53],
    education: [pc.psu, 1.6, 0.52, 3.14],
    contact: [pc.frame, 0, -5.76, 5.08],
  } as const;
  const screenPoint = new Vector3();
  // Match the hero's stacked layout, including tablets and rotated phones.
  const portrait = window.matchMedia('(orientation: portrait)');
  let stacked = portrait.matches;
  return {
    resize(width: number, height: number, pixelRatio: number) {
      stacked = portrait.matches;
      camera.aspect = width / height;
      const budget = camera.aspect < 0.86 ? 590000 : 1250000;
      const ratio = Math.min(pixelRatio, Math.sqrt(budget / (width * height)));
      if (
        canvas.width === Math.floor(width * ratio) &&
        canvas.height === Math.floor(height * ratio)
      )
        return;
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    },
    render(
      from: SceneStop,
      to: SceneStop,
      progress: number,
      pointerX: number,
      pointerY: number,
      readProgress: number,
      stopFans: boolean,
      caseSpace: number,
    ) {
      const a = shots[from],
        b = shots[to];
      // Finish assembly with the case filling the viewport, then pull
      // back as the contact heading and the footer come into view.
      const t = smooth(progress, 0, to === 'contact' ? 0.79 : 1);
      const clock = stops.indexOf(from) + (from === to ? 0 : progress);
      const hero = 1 - smooth(clock, 0, 0.8);
      studio.setIntro(1 - smooth(clock, 0.24, 1));
      const final = from === 'contact' ? 1 : to === 'contact' ? t : 0;
      const narrow = 1 - smooth(camera.aspect, 0.7, 1.33);
      for (const move of assemble) move(clock);
      studio.shadow(clock);
      updatePower(clock >= seated, stopFans);
      material.uniforms['sweep'].value = 6 - 12 * smooth(progress, 0.51, 0.98);

      const arc = Math.sin(t * Math.PI);
      const pan =
        Math.sin(readProgress * Math.PI * 2) *
        (1 - t) *
        (from === 'projects'
          ? 1
          : from === 'top' || from === 'contact'
            ? 0
            : 0.18);
      target.set(
        mix(a[0], b[0], t) + pan * 1.4,
        mix(a[1], b[1], t),
        mix(a[2], b[2], t),
      );
      const orbit = final * 0.17 * (1 - smooth(clock, seated - 0.1, lastStep));
      const yaw = mix(a[4], b[4], t) + pointerX * 0.072 + pan * 0.43 - orbit;
      const pitch = mix(a[5], b[5], t) + pointerY * 0.046 + arc * 0.12;
      const room = MathUtils.clamp(caseSpace, 0.22, 0.88);
      // A wider final lens brings both rows of fans into view.
      camera.fov = 40 + 16 * final;
      const fitCase = Math.max(13.45 / room + 6.36, 16.8 / camera.aspect);
      const distance =
        (mix(a[3], b[3], t) + arc * 3) *
          Math.max(
            1 + (stacked ? 0.48 * hero : 0),
            mix(0.8, 0, final) / camera.aspect,
          ) +
        final * (fitCase - shots.contact[3]);
      camera.position
        .setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw)
        .add(target);
      camera.lookAt(target);
      camera.rotateZ(mix(a[6], b[6], t));
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = stacked ? 0 : -0.38 * hero;
      // On phones the project index uses more of the frame. Keep the SSD
      // visible above its heading through both camera transitions.
      const drive =
        1 - smooth(Math.abs(clock - stops.indexOf('projects')), 0, 1);
      const focus = mix(
        mix(0.56, 0.51 + drive * 0.18, narrow),
        1 - room,
        final,
      );
      camera.projectionMatrix.elements[9] =
        -mix(focus, stacked ? 0.475 : 0.067, hero) + 0.36 * arc;
      if (!animation) renderer.render(scene, camera);
      if (to === 'top' || from === to || progress === 0) return;
      const [part, x, y, z] = contacts[to];
      // The final fan loop can render later, after this frame's scroll update.
      if (animation) camera.updateMatrixWorld();
      return part.localToWorld(screenPoint.set(x, y, z)).project(camera);
    },
    dispose() {
      scene.traverse((object) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
      cancelAnimationFrame(animation);
      studio.dispose();
      renderer.dispose();
    },
  };
}
