import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Mesh,
  type ShaderMaterial,
  Shape,
  TorusGeometry,
  Uint8BufferAttribute,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Board space: XY runs along the PCB, positive Z faces the open side of the case.
export const ink = 0x101217,
  carbon = 0x242931,
  edge = 0x555d64,
  steel = 0xa2abb1,
  nickel = 0xd4d8d6,
  gold = 0xd69c46,
  pcb = 0x162b2a,
  lid = 0xadb0b0,
  substrate = 0x1d5545,
  socketPin = 0xc59655,
  capacitor = 0xbfc4c6,
  mint = 0x64ffce;

// Pack the finish into the fourth byte of each vertex colour. All surfaces
// of a moving part still share one draw call, including the metal inlays.
export const finishes = {
  ALUMINIUM: 1,
  RESIN: 2,
  BRASS: 3,
  CAPACITOR: 4,
  TRIM: 5,
  BEARING: 6,
  BLADE: 7,
  VENT: 8,
};
const finishByColour = new Map([
  [lid, finishes.ALUMINIUM],
  [substrate, finishes.RESIN],
  [socketPin, finishes.BRASS],
  [gold, finishes.BRASS],
  [0xc0a56f, finishes.BRASS],
  [capacitor, finishes.CAPACITOR],
  [mint, finishes.TRIM],
  [0x555557, finishes.BEARING],
  [0x27282b, finishes.BLADE],
  [0x191b1d, finishes.VENT],
]);

// Bake fixed details into one indexed mesh per independently moving part.
const unitBox = new BoxGeometry();
export class Part {
  private points: number[] = [];
  private normals: number[] = [];
  private colours: number[] = [];
  private indices: number[] = [];
  add(
    geometry: BufferGeometry,
    colour: number,
    x: number,
    y: number,
    z: number,
    angle = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) {
    const position = geometry.getAttribute('position'),
      normal = geometry.getAttribute('normal');
    const finish = finishByColour.get(colour) ?? 0;
    const start = this.points.length / 3,
      c = Math.cos(angle),
      s = Math.sin(angle);
    for (let i = 0; i < position.count; i++) {
      this.points.push(
        x + c * sx * position.getX(i) - s * sy * position.getY(i),
        y + s * sx * position.getX(i) + c * sy * position.getY(i),
        z + sz * position.getZ(i),
      );
      this.normals.push(
        c * normal.getX(i) - s * normal.getY(i),
        s * normal.getX(i) + c * normal.getY(i),
        normal.getZ(i),
      );
      this.colours.push(
        colour >> 16,
        (colour >> 8) & 255,
        colour & 255,
        finish,
      );
    }
    const index = geometry.index;
    for (let i = 0; i < (index?.count ?? position.count); i++)
      this.indices.push(start + (index ? index.getX(i) : i));
  }
  box(
    colour: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    bevel = 0,
    angle = 0,
  ) {
    if (!bevel) {
      // Reuse a single primitive for the hundreds of contacts and traces.
      this.add(unitBox, colour, x, y, z, angle, w, h, d);
      return;
    }
    this.add(new RoundedBoxGeometry(w, h, d, 1, bevel), colour, x, y, z, angle);
  }
  disc(
    colour: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    segments = 16,
  ) {
    this.add(
      new CylinderGeometry(r, r, h, segments).rotateX(Math.PI / 2),
      colour,
      x,
      y,
      z,
    );
  }
  ring(
    colour: number,
    x: number,
    y: number,
    z: number,
    r: number,
    thickness: number,
  ) {
    this.add(new TorusGeometry(r, thickness, 6, 56), colour, x, y, z);
  }
  // Chamfered sheet metal, including a bevel to catch the edge light.
  plate(
    colour: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    cut: number,
    depth: number,
    angle = 0,
  ) {
    const shape = new Shape();
    const a = w / 2,
      b = h / 2;
    shape.moveTo(-a + cut, -b);
    shape.lineTo(a - cut, -b);
    shape.lineTo(a, cut - b);
    shape.lineTo(a, b - cut);
    shape.lineTo(a - cut, b);
    shape.lineTo(cut - a, b);
    shape.lineTo(-a, b - cut);
    shape.lineTo(-a, cut - b);
    shape.closePath();
    this.add(
      new ExtrudeGeometry(shape, {
        depth,
        bevelSegments: 1,
        bevelSize: 0.022,
        bevelThickness: 0.018,
      }),
      colour,
      x,
      y,
      z,
      angle,
    );
  }
  bolt(x: number, y: number, z: number) {
    this.disc(ink, x, y, z - 0.01, 0.099, 0.034, 20);
    this.disc(0xc0a56f, x, y, z + 0.008, 0.075, 0.035, 18);
    this.disc(ink, x, y, z + 0.03, 0.039, 0.012, 6);
  }
  mesh(material: ShaderMaterial) {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(this.points, 3));
    geo.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('tint', new Uint8BufferAttribute(this.colours, 4, true));
    geo.setIndex(this.indices);
    return new Mesh(geo, material);
  }
}
