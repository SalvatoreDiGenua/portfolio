import {
  CatmullRomCurve3,
  Mesh,
  PlaneGeometry,
  TubeGeometry,
  Vector3,
  type ShaderMaterial,
} from 'three';
import { Part, carbon, edge, ink, mint } from './parts';

type AttachRotor = (parent: Mesh, x: number, z: number) => Mesh;

// The board sits on the back tray. The two exposed faces meet at an
// unframed glass corner, leaving the intake fans visible from either side.
export function buildChassis(
  material: ShaderMaterial,
  glass: ShaderMaterial,
  addFan: AttachRotor,
) {
  const panel = new Part();
  const centre = 1.35;
  const left = -5.15;
  const right = 7.85;

  panel.box(ink, centre, 0, -0.8, 13, 12.32, 0.56, 0.11);
  panel.box(carbon, centre, 0, -0.457, 12.77, 12.06, 0.14, 0.065);
  panel.box(ink, left, 0, 1.98, 0.24, 12.34, 6.12, 0.062);
  panel.box(carbon, left + 0.13, -2.61, 2.58, 0.04, 4.35, 4.03);
  panel.box(carbon, right - 0.064, 0, -0.38, 0.165, 12.29, 1.46, 0.05);
  panel.box(edge, left, 0, 5.055, 0.084, 12.24, 0.058);
  panel.box(ink, 4.39, 0, -0.05, 0.32, 10.25, 0.78, 0.135);
  panel.box(edge, 4.39, 0, 0.345, 0.115, 9.98, 0.045, 0.02);

  // The GPU loom bends under the card and passes behind the fan tray.
  panel.box(ink, 3.8, -2.36, 2.38, 0.54, 0.48, 1.05, 0.076);
  for (let i = 0; i < 6; i++) {
    const z = 1.97 + i * 0.154;
    const cable = new CatmullRomCurve3([
      new Vector3(3.83, -2.34, z),
      new Vector3(4.29, -2.41, z),
      new Vector3(4.51, -3.04, z),
      new Vector3(4.02, -3.84, z * 0.88),
      new Vector3(3.53, -4.04, 0.42),
      new Vector3(3.53, -4.04, -0.42),
    ]);
    panel.add(
      new TubeGeometry(cable, 28, 0.074, 7),
      i === 2 ? edge : ink,
      0,
      0,
      0,
    );
  }

  // Expansion slot covers and the exhaust grille.
  for (let i = 0; i < 8; i++) {
    const y = -4.43 + i * 0.49;
    panel.box(0x191b1d, left + 0.187, y, 2.5, 0.105, 0.4, 3.8, 0.044);
    panel.box(edge, left + 0.244, y, 2.45, 0.013, 0.046, 3.44);
  }
  for (const sign of [-1, 1]) {
    const y = sign * 6.14;
    panel.box(ink, centre, y, 1.995, 13.16, 0.41, 6.27, 0.065);
    panel.box(carbon, centre, y, 5.115, 13.1, 0.293, 0.074, 0.025);
    panel.box(edge, centre, y - sign * 0.157, 5.115, 13.085, 0.024, 0.044);
    panel.box(ink, centre, y - sign * 0.305, 2.51, 12.32, 0.24, 4.63, 0.036);
    panel.box(mint, centre, y - sign * 0.376, 4.829, 12.11, 0.041, 0.046);
    for (let i = 0; i < 32; i++)
      panel.box(
        carbon,
        centre,
        y + sign * 0.206,
        -0.45 + i * 0.152,
        11.58,
        0.024,
        0.05,
      );
    for (const x of [left + 0.21, right - 0.21]) panel.bolt(x, y, 5.17);
  }
  for (const x of [left + 1.04, right - 1.04])
    panel.box(ink, x, -6.49, 2.14, 1.45, 0.33, 4.63, 0.078);

  const frame = panel.mesh(material);
  const frontPane = new Mesh(new PlaneGeometry(13, 11.97), glass);
  frontPane.position.set(centre, 0, 5.08);
  const sidePane = new Mesh(new PlaneGeometry(4.79, 11.97), glass);
  sidePane.rotation.y = Math.PI / 2;
  sidePane.position.set(right, 0, 2.685);
  // Only the viewing camera sees the glass. It must not darken the tray.
  frontPane.layers.set(1);
  sidePane.layers.set(1);
  frame.add(frontPane, sidePane);

  // One shared housing and one shared rotor geometry for all nine fans.
  // Local Z always points towards the interior, including ceiling mounts.
  const housing = new Part();
  housing.box(ink, 0, 0, -0.091, 2.36, 2.36, 0.205, 0.091);
  housing.plate(carbon, 0, 0, 0.008, 2.29, 2.29, 0.125, 0.061);
  housing.disc(0x0b1417, 0, 0, 0.084, 1.13, 0.036, 48);
  housing.ring(ink, 0, 0, 0.202, 1.122, 0.067);
  housing.ring(mint, 0, 0, 0.262, 1.064, 0.021);
  housing.ring(edge, 0, 0, 0.28, 1.106, 0.016);
  for (const sign of [-1, 1]) {
    housing.box(carbon, 0, sign * 1.15, 0.139, 2.31, 0.064, 0.272, 0.016);
    housing.box(carbon, sign * 1.15, 0, 0.139, 0.064, 2.31, 0.272, 0.016);
    housing.box(edge, 0, sign * 1.184, 0.077, 2.23, 0.02, 0.055);
    housing.box(mint, 0, sign * 1.184, 0.185, 1.91, 0.02, 0.025);
  }
  for (const x of [-1.017, 1.017])
    for (const y of [-1.017, 1.017]) housing.bolt(x, y, 0.111);
  const mount = housing.mesh(material);
  function install(
    x: number,
    y: number,
    z: number,
    scale: number,
    rx = 0,
    ry = 0,
  ) {
    const support = mount.clone();
    support.position.set(x, y, z);
    support.rotation.set(rx, ry, 0);
    support.scale.setScalar(scale);
    frame.add(support);
    addFan(support, 0, 0.156);
  }
  for (const side of [-1, 1]) {
    for (const slot of [-1, 0, 1])
      install(
        centre + slot * 4.02,
        side * 5.45,
        2.58,
        1.68,
        (side * Math.PI) / 2,
      );
    install(6.11, side * 1.704, -0.072, 1.422);
  }
  install(-4.784, 2.47, 2.56, 1.66, 0, Math.PI / 2);

  return frame;
}
