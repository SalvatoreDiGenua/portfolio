import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  type ShaderMaterial,
  Shape,
  TubeGeometry,
  Vector3,
} from 'three';
import {
  Part,
  ink,
  carbon,
  edge,
  steel,
  nickel,
  gold,
  pcb,
  mint,
  capacitor,
  lid,
  socketPin,
  substrate,
} from './parts';
import { buildChassis } from './chassis';

function motherboard() {
  const p = new Part();
  p.box(0x12201f, 0, 0, -0.12, 8.4, 9.4, 0.24, 0.1);
  // The traces sit flush with the solder mask. Route the bundles out of
  // the socket at 45 degrees using a single shared, two-triangle strip.
  const strip = new PlaneGeometry();
  function trace(x: number, top: number, bottom: number, colour: number) {
    p.add(strip, colour, x, (top + bottom) / 2, 0.005, 0, 0.012, top - bottom);
  }
  for (let i = 0; i < 78; i++) {
    const x = -3.98 + i * 0.102;
    const colour = i % 7 === 0 ? 0x478e79 : 0x26433e;
    if (x > -1.93 && x < 0.69) {
      const direction = x < -0.67 ? -1 : 1;
      const y = 0.35 - Math.abs(x + 0.67) * 0.21;
      trace(x, 4.56, y, colour);
      p.add(
        strip,
        colour,
        x + direction * 0.17,
        y - 0.17,
        0.005,
        (direction * Math.PI) / 4,
        0.012,
        0.49,
      );
      trace(x + direction * 0.34, y - 0.34, -4.43, colour);
    } else if (x < -2.27 || x > 1.03) {
      trace(x, 4.56, -4.43, colour);
    }
    p.disc(gold, x, 4.55, 0.006, 0.034, 0.01, 6);
  }
  for (let i = 0; i < 8; i++) {
    const x = -3.97 + i * 1.11;
    for (let j = 0; j < 12; j++) {
      const y = -4.05 + j * 0.735;
      p.box(ink, x, y, 0.042, 0.27, 0.15, 0.075);
      for (const side of [-1, 1])
        p.box(steel, x + side * 0.126, y, 0.05, 0.034, 0.13, 0.08);
    }
  }
  // SMD capacitors, controller packages, solder pads and vias.
  for (const [x, y] of [
    [-2.27, -0.11],
    [0.67, 0.11],
    [3.14, -0.47],
    [-2.65, -2.62],
    [0.27, -2.74],
  ]) {
    p.box(ink, x, y, 0.067, 0.41, 0.42, 0.13, 0.025);
    for (let i = 0; i < 8; i++)
      for (const side of [-1, 1]) {
        p.box(
          steel,
          x + side * 0.233,
          y - 0.16 + i * 0.046,
          0.055,
          0.077,
          0.022,
          0.03,
        );
        p.box(
          steel,
          x - 0.16 + i * 0.046,
          y + side * 0.233,
          0.055,
          0.022,
          0.077,
          0.03,
        );
      }
  }
  for (let i = 0; i < 28; i++) {
    const x = -2.65 + 0.131 * i;
    p.box(0x584430, x, 0.414, 0.054, 0.072, 0.135, 0.087);
    for (const side of [-1, 1])
      p.box(steel, x, 0.414 + side * 0.057, 0.058, 0.075, 0.034, 0.093);
    p.disc(gold, x, -1.288, 0.018, 0.024, 0.021, 8);
  }
  // Rear ports, power stages and finned VRM heatsinks.
  p.box(carbon, -3.47, 2, 0.47, 1.27, 4.62, 0.92, 0.1);
  for (let i = 0; i < 12; i++) {
    const x = -2.68 + i * 0.35;
    p.box(edge, x, 4.07, 0.28, 0.3, 0.44, 0.55, 0.04);
    p.disc(carbon, x, 3.55, 0.22, 0.135, 0.42);
    p.disc(steel, x, 3.55, 0.439, 0.123, 0.02);
    p.box(i % 4 === 0 ? gold : carbon, x, 3.55, 0.452, 0.13, 0.021, 0.01);
  }
  for (let i = 0; i < 12; i++)
    p.box(steel, -3.96 + 0.088 * i, 1.94, 0.99, 0.044, 4.18, 0.18);
  p.plate(0x414347, -3.45, 2, 1.065, 1.12, 3.54, 0.26, 0.087);
  p.plate(0x242729, -3.45, 2, 1.164, 1.04, 3.44, 0.24, 0.086);
  for (let i = 0; i < 5; i++)
    p.box(ink, -3.43, 2.38 + i * 0.154, 1.268, 0.85, 0.063, 0.029, 0, -0.52);
  p.bolt(-3.45, 0.53, 1.29);
  // Upper heat spreader above the socket.
  for (let i = 0; i < 7; i++)
    p.box(0x393c42, -0.75, 4.24, 0.59 + i * 0.084, 3.7, 0.58, 0.04);
  p.plate(carbon, -0.75, 4.24, 1.12, 3.81, 0.68, 0.21, 0.115);
  for (let i = 0; i < 4; i++)
    p.box(ink, 0.05 + i * 0.148, 4.24, 1.257, 0.065, 0.66, 0.021, 0, -0.57);
  p.box(mint, -1.59, 4.02, 1.26, 1.31, 0.025, 0.02);
  p.box(mint, -3.73, 1.63, 1.275, 0.041, 1.96, 0.01);
  for (let i = 0; i < 9; i++) {
    p.disc(carbon, -2.36, 0.62 + i * 0.32, 0.23, 0.139, 0.46);
    p.disc(capacitor, -2.36, 0.62 + i * 0.32, 0.466, 0.121, 0.02, 24);
  }
  // LGA socket and retaining frame.
  p.box(ink, -0.67, 1.92, 0.17, 2.75, 2.66, 0.33, 0.13);
  p.box(steel, -0.67, 1.92, 0.37, 2.53, 2.51, 0.17, 0.1);
  p.box(ink, -0.67, 1.92, 0.47, 2.28, 2.27, 0.09, 0.04);
  const pin = new CylinderGeometry(0.009, 0.027, 0.051, 4, 1, true)
    .rotateX(1.06)
    .rotateZ(-0.41)
    .toNonIndexed();
  pin.computeVertexNormals();
  for (let x = 0; x < 24; x++)
    for (let y = 0; y < 24; y++) {
      if (x >= 8 && x < 16 && y >= 8 && y < 16) continue;
      p.add(pin, socketPin, -1.613 + x * 0.082, 0.977 + y * 0.082, 0.53);
    }
  // Steel load plate, hinge, locking arm and lever.
  for (const side of [-1, 1]) {
    p.box(steel, -0.67 + side * 1.15, 1.92, 0.516, 0.145, 2.29, 0.109, 0.024);
    p.box(steel, -0.67, 1.92 + side * 1.15, 0.518, 2.29, 0.14, 0.099, 0.022);
    p.add(
      new CylinderGeometry(0.093, 0.093, 0.65, 20).rotateZ(Math.PI / 2),
      edge,
      -0.67 + side * 0.64,
      3.172,
      0.484,
    );
  }
  const lever = new CatmullRomCurve3(
    [
      new Vector3(-1.72, 3.18, 0.493),
      new Vector3(0.61, 3.18, 0.493),
      new Vector3(0.723, 3.09, 0.5),
      new Vector3(0.723, 0.91, 0.46),
      new Vector3(0.746, 0.68, 0.56),
      new Vector3(0.93, 0.68, 0.61),
    ],
    false,
    'catmullrom',
    0.07,
  );
  p.add(new TubeGeometry(lever, 55, 0.043, 10), nickel, 0, 0, 0);
  p.box(edge, 0.717, 0.87, 0.41, 0.22, 0.21, 0.13, 0.033);
  for (const x of [-1.87, 0.53])
    for (const y of [0.76, 3.08]) p.bolt(x, y, 0.481);
  for (let j = 0; j < 4; j++) {
    const x = 1.34 + 0.5 * j;
    p.box(ink, x, 2.03, 0.22, 0.35, 4.62, 0.43, 0.045);
    p.box(edge, x, 2.03, 0.44, 0.26, 4.32, 0.022);
    p.box(ink, x, 2.03, 0.46, 0.115, 4.12, 0.025);
    for (const y of [-0.25, 4.3])
      p.box(steel, x, y, 0.37, 0.31, 0.25, 0.4, 0.03);
  }
  p.box(ink, 3.73, 2.21, 0.34, 0.62, 3.26, 0.68, 0.04);
  p.box(mint, 3.42, 2.21, 0.655, 0.028, 1.84, 0.025);
  for (let i = 0; i < 12; i++)
    for (const x of [3.6, 3.86])
      p.box(edge, x, 0.78 + 0.26 * i, 0.69, 0.155, 0.16, 0.03);
  for (const y of [-1.68, -3.86]) {
    p.box(ink, -0.61, y, 0.19, 5.92, 0.39, 0.39, 0.04);
    p.box(steel, -0.61, y, 0.4, 5.8, 0.26, 0.04);
    p.box(ink, -0.61, y, 0.43, 5.73, 0.11, 0.07);
    p.box(edge, 2.4, y, 0.29, 0.45, 0.43, 0.34, 0.04);
  }
  p.box(ink, -2.81, -0.66, 0.2, 0.29, 0.99, 0.41);
  p.disc(gold, 1.53, -0.66, 0.17, 0.109, 0.33);
  p.box(carbon, 3.28, -2.33, 0.27, 1.42, 2.28, 0.51, 0.1);
  for (let i = 0; i < 10; i++)
    p.box(edge, 3.28, -3.24 + i * 0.2, 0.56, 1.21, 0.066, 0.19);
  for (const x of [-3.91, 3.91])
    for (const y of [-4.44, 0, 4.44]) {
      p.disc(gold, x, y, 0.035, 0.136, 0.07);
      p.bolt(x, y, 0.097);
    }
  return p;
}

function processor() {
  const p = new Part();
  p.box(gold, 0, 0, 0.03, 2, 2, 0.06, 0.02);
  p.box(substrate, 0, 0, 0.11, 2.1, 2.1, 0.105, 0.035);
  p.box(edge, 0, 0, 0.17, 1.84, 1.84, 0.12, 0.05);
  p.box(0x626568, 0, 0, 0.225, 1.78, 1.78, 0.086, 0.04);
  p.box(lid, 0, 0, 0.285, 1.74, 1.74, 0.139, 0.047);
  p.box(0xe4c580, -0.933, -0.935, 0.172, 0.07, 0.07, 0.012, 0, 0.785);
  for (let i = 0; i < 24; i++) {
    for (const side of [-1, 1])
      p.box(gold, side * 0.985, i * 0.077 - 0.89, 0.17, 0.063, 0.036, 0.012);
  }
  return p;
}

function drive() {
  const p = new Part();
  p.box(pcb, 0, 0, 0.04, 4.41, 0.94, 0.08, 0.04);
  for (let i = 0; i < 4; i++) {
    p.box(carbon, -1.45 + i * 0.89, 0, 0.148, 0.8, 0.76, 0.14, 0.05);
    for (let j = 0; j < 4; j++)
      p.box(edge, -1.7 + i * 0.89 + j * 0.175, 0, 0.219, 0.058, 0.61, 0.028);
  }
  p.box(mint, -0.11, -0.397, 0.103, 3.54, 0.031, 0.023);
  for (let i = 0; i < 10; i++)
    p.box(gold, -2.04, -0.36 + i * 0.08, 0.084, 0.25, 0.05, 0.015);
  p.bolt(2, 0, 0.129);
  return p;
}

function memory() {
  const p = new Part();
  p.box(0x1a2929, 0, 0, 0.65, 0.11, 4.14, 1.3);
  for (let i = 0; i < 32; i++)
    p.box(gold, 0, -1.97 + i * 0.126, 0.139, 0.13, 0.074, 0.23);
  p.box(carbon, 0, 0, 1.02, 0.29, 4.13, 1.32, 0.095);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      p.box(edge, side * 0.16, -1.76 + i * 0.44, 0.96, 0.04, 0.21, 0.9);
  }
  p.box(steel, 0, 0, 1.67, 0.24, 4.03, 0.09, 0.038);
  p.box(mint, 0, 0, 1.75, 0.157, 3.91, 0.083, 0.035);
  p.box(ink, 0, 0, 1.79, 0.21, 0.48, 0.062, 0.025);
  return p;
}

function fan(material: ShaderMaterial) {
  const p = new Part();
  // The blade pitch decreases toward the tip. Twist the solid geometry
  // before making radial copies, so highlights move across the vanes.
  const blade = new Shape();
  blade.moveTo(0.21, -0.105);
  blade.bezierCurveTo(0.49, -0.13, 0.895, 0.014, 1.004, 0.146);
  blade.quadraticCurveTo(0.96, 0.38, 0.84, 0.552);
  blade.bezierCurveTo(0.65, 0.331, 0.39, 0.188, 0.199, 0.14);
  const geo = new ExtrudeGeometry(blade, {
    depth: 0.027,
    bevelSegments: 1,
    bevelSize: 0.01,
    bevelThickness: 0.012,
    curveSegments: 9,
  });
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) + 0.053 + (y - 0.29 * x) * (0.56 - 0.23 * x));
  }
  geo.computeVertexNormals();
  for (let i = 0; i < 9; i++)
    p.add(geo, 0x27282b, 0, 0, 0, (i * Math.PI * 2) / 9);
  p.disc(ink, 0, 0, 0.094, 0.341, 0.23, 48);
  p.disc(steel, 0, 0, 0.21, 0.298, 0.032, 48);
  p.disc(0x555557, 0, 0, 0.232, 0.283, 0.017, 48);
  p.ring(edge, 0, 0, 0.243, 0.256, 0.006);
  p.disc(ink, 0, 0.219, 0.244, 0.017, 0.007);
  return p.mesh(material);
}

function fanMount(p: Part, x: number, y: number, z: number) {
  p.disc(0x070b0e, x, y, z, 1.13, 0.14, 56);
  p.ring(ink, x, y, z + 0.126, 1.11, 0.079);
  p.ring(steel, x, y, z + 0.152, 1.17, 0.019);
  p.ring(mint, x, y, z + 0.17, 1.055, 0.019);
}

function graphics() {
  const p = new Part();
  p.box(ink, 0, 0.49, -1.06, 5.78, 0.38, 1.94, 0.05);
  p.box(ink, 0, 0, 0, 7.63, 2.87, 0.72, 0.166);
  for (let i = 0; i < 58; i++)
    p.box(edge, -3.53 + i * 0.124, 0, 0.333, 0.055, 2.66, 0.2);
  p.box(carbon, 0, 0, 0.465, 7.52, 2.77, 0.16, 0.08);
  for (const side of [-1, 1]) {
    const x = side * 1.81;
    fanMount(p, x, 0, 0.58);
    for (const y of [-1.26, 1.26]) {
      p.plate(0x56595d, x, y, 0.55, 2.51, 0.162, 0.076, 0.114);
      p.box(mint, x, y, 0.67, 1.48, 0.027, 0.014);
    }
    p.box(edge, side * 3.49, 0, 0.62, 0.32, 2.66, 0.2, 0.076);
    for (const end of [-1, 1]) {
      p.plate(
        0x61656a,
        side * 0.425,
        end * 0.671,
        0.589,
        0.182,
        1.59,
        0.05,
        0.106,
        side * end * 0.47,
      );
      p.plate(
        0x25272a,
        side * 0.411,
        end * 0.66,
        0.702,
        0.163,
        1.47,
        0.05,
        0.049,
        side * end * 0.47,
      );
      p.plate(
        0x484c50,
        side * 3.1,
        end * 0.97,
        0.57,
        0.17,
        0.81,
        0.066,
        0.094,
        side * end * 0.69,
      );
    }
    for (let i = 0; i < 6; i++)
      p.box(
        ink,
        side * 3.49,
        -0.5 + i * 0.18,
        0.73,
        0.265,
        0.054,
        0.036,
        0,
        -0.36,
      );
    for (const y of [-1.12, 1.12]) p.bolt(side * 3.49, y, 0.744);
  }
  return p;
}

function cooler() {
  const p = new Part();
  for (let i = 0; i < 12; i++)
    p.box(i === 0 ? gold : edge, 0, 0, 0.04 + i * 0.089, 2.65, 2.57, 0.047);
  p.plate(edge, 0, 0, 1.01, 2.69, 2.63, 0.19, 0.09);
  p.plate(carbon, 0, 0, 1.11, 2.61, 2.55, 0.18, 0.069);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++)
      p.disc(0xac733f, side * 1.23, (i - 1) * 0.39, 0.59, 0.071, 0.96);
  fanMount(p, 0, 0, 1.18);
  for (const x of [-1.13, 1.13])
    for (const y of [-1.1, 1.1]) p.bolt(x, y, 1.21);
  return p;
}

function powerSupply() {
  const p = new Part();
  p.box(carbon, 0, 0, 1.23, 8.38, 1.88, 3.65, 0.15);
  p.box(ink, 0, 0, 3.08, 8.05, 1.51, 0.08, 0.035);
  for (let i = 0; i < 32; i++)
    p.box(edge, -3.72 + i * 0.139, 0, 3.122, 0.053, 1.29, 0.032, 0, -0.22);
  p.box(mint, 2.68, -0.42, 3.142, 1.84, 0.062, 0.022);
  for (const x of [-3.91, 3.91])
    for (const y of [-0.64, 0.64]) p.bolt(x, y, 3.14);
  for (let i = 0; i < 5; i++) {
    const path = new CatmullRomCurve3([
      new Vector3(3.47, -0.2, 0),
      new Vector3(4.39, 1.2, -0.31),
      new Vector3(4.36, 6.53, 0.39 + i * 0.19),
      new Vector3(4.15, 7.64, 1.47),
      new Vector3(3.65, 7.96 + i * 0.12, 0.641),
    ]);
    p.add(new TubeGeometry(path, 34, 0.083, 6), i === 2 ? edge : ink, 0, 0, 0);
  }
  return p;
}

export function buildComputer(material: ShaderMaterial, glass: ShaderMaterial) {
  const root = new Group();
  const fans: Mesh[] = [];
  const impeller = fan(material);
  function addFan(parent: Mesh, x: number, z: number) {
    const blades = impeller.clone();
    blades.position.set(x, 0, z);
    parent.add(blades);
    fans.push(blades);
    return blades;
  }
  const board = motherboard().mesh(material);
  root.add(board);
  function place(part: Part, x: number, y: number, z: number) {
    const mesh = part.mesh(material);
    mesh.position.set(x, y, z);
    root.add(mesh);
    return mesh;
  }
  const cpu = place(processor(), -0.67, 1.92, 0.55);
  const ssd = place(drive(), -0.47, -0.66, 0.34);
  const gpu = place(graphics(), -0.17, -2.24, 2.4);
  addFan(gpu, -1.81, 0.68);
  addFan(gpu, 1.81, 0.68);
  const ram = [
    place(memory(), 1.84, 2.03, 0.32),
    place(memory(), 2.84, 2.03, 0.32),
  ];
  const sink = place(cooler(), -0.67, 1.92, 0.91);
  addFan(sink, 0, 1.28);
  const psu = place(powerSupply(), 0, -5.78, 0);
  const frame = buildChassis(material, glass, addFan);
  root.add(frame);
  return { root, cpu, ssd, gpu, ram, sink, psu, frame, fans };
}
