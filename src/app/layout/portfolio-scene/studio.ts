import {
  AdditiveBlending,
  BufferGeometry,
  DataTexture,
  DepthTexture,
  Float32BufferAttribute,
  LessEqualCompare,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshDepthMaterial,
  OrthographicCamera,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { finishes } from './parts';

// A single channel of tileable, brushed grain. Mipmaps remove the shimmer
// that screen-sized procedural scratches produce during a camera move.
function brushedMetal() {
  const size = 256;
  const data = new Uint8Array(size * size);
  let seed = 41;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed >>> 24;
  }
  for (let y = 0; y < size; y++) {
    const line = noise();
    let streak = noise();
    for (let x = 0; x < size; x++) {
      if (x % 8 === 0) streak = noise();
      data[y * size + x] = (line + 2 * streak + noise()) / 4;
    }
  }
  const map = new DataTexture(data, size, size, RedFormat);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// The light covers the fixed motherboard, including the space in front of it.
// Cache its depth pass while the camera moves around a stationary assembly.
export function createStudio(renderer: WebGLRenderer, scene: Scene) {
  const size = renderer.domElement.clientWidth < 700 ? 768 : 1280;
  const light = new OrthographicCamera(-8, 10, 10, -8, 1, 44);
  light.position.set(-10, 13, 13);
  light.lookAt(0, -1, 0);
  light.updateMatrixWorld();
  const depthTexture = new DepthTexture(size, size);
  depthTexture.compareFunction = LessEqualCompare;
  depthTexture.minFilter = depthTexture.magFilter = LinearFilter;
  const depth = new WebGLRenderTarget(size, size, { depthTexture });
  const grain = brushedMetal();
  const silhouette = new MeshDepthMaterial();
  const power = { value: 0 };
  const intro = { value: 1 };
  const material = new ShaderMaterial({
    defines: finishes,
    uniforms: {
      intro,
      grainMap: { value: grain },
      power,
      sweep: { value: 6 },
      depthMap: { value: depth.depthTexture },
      lightMatrix: {
        value: new Matrix4().multiplyMatrices(
          light.projectionMatrix,
          light.matrixWorldInverse,
        ),
      },
      pixel: { value: 1 / size },
    },
    vertexShader: `
      attribute vec4 tint;
      flat out int finish;
      uniform mat4 lightMatrix;
      varying vec3 vN, paint, local, world, shadow;
      void main() {
        local = position;
        paint = tint.rgb;
        finish = int(tint.a*255.+.5);
        world = (modelMatrix * vec4(position,1.)).xyz;
        vN = mat3(modelMatrix)*normal;
        shadow = (lightMatrix * vec4(world + vN*.016,1.)).xyz*.5+.5;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }
    `,
    fragmentShader: `
      varying vec3 vN, paint, local, world, shadow;
      flat in int finish;
      uniform float power,sweep,pixel,intro;
      uniform sampler2DShadow depthMap;
      uniform sampler2D grainMap;

      // Four bilinear depth comparisons cover a 4x4 footprint.
      float visibility(){
        float slope=min(.002,abs(dFdx(shadow.z))+abs(dFdy(shadow.z)));
        if(any(greaterThan(abs(shadow-.5),vec3(.5))))return 1.;
        vec3 p=shadow-vec3(0.,0.,.0004+slope*.4);
        vec3 d=vec3(pixel*.81,-pixel*.81,0.);
        return .25*(texture(depthMap,p+d.xxz)+texture(depthMap,p+d.xyz)
                    +texture(depthMap,p+d.yxz)+texture(depthMap,p+d.yyz));
      }
      float strip(float x,float width,float blur){
        return 1.-smoothstep(width,width+blur,abs(x));
      }
      void main(){
        vec3 n=normalize(vN);
        vec3 view=normalize(cameraPosition-world);
        vec3 r=reflect(-view,n);
        float key=max(dot(n,normalize(vec3(-10.,14.,13.))),0.);
        float fresnel=pow(1.-clamp(dot(n,view),0.,1.),4.);
        float metal=smoothstep(.22,.62,paint.r);
        float ao=mix(.47,1.,smoothstep(.0,.54,world.z));
        float lit=visibility();
        float satin=texture2D(grainMap,local.xy*vec2(.52,1.08)).r-.5;
        // The studio reflects in the metal. The flags between the lights
        // keep the bevels, channels and side walls dark at grazing angles.
        float panel=strip(r.x+.31*r.y-.16-.042*world.x,.035,.43);
        float ceiling=strip(r.y-.67-r.x*.24,.08,.19);
        float fill=strip(r.x+r.y*.45+.64,.025,.13);
        float spec=panel*.57+ceiling*.84+fill*.62;
        float rim=strip(r.x-.42*r.y+.11+.055*world.x,.017,.155);
        float glint=strip(r.y+.24*r.x+.32,.028,.13);
        vec3 base=pow(paint,vec3(1.45));
        vec3 reflection=mix(vec3(.045),paint*.83,metal);
        float softBox=spec*(1.-.49*intro)+intro*(rim*.94+glint*.62);
        vec3 colour=base*(.24+.32*key*lit+.08*n.y+satin*.14*metal)
          + reflection*softBox*(.24+.76*lit);
        colour+=vec3(.28,.34,.36)*fresnel*(.26+softBox);
        colour*=ao*mix(.52,1.,lit)*(1.-intro*(.34-.18*metal));
        if(finish==ALUMINIUM){
          // Broad reflected strips travel across the brushed heat spreader.
          float x=local.x+2.35*(r.x-.52*r.y)-.09*local.y;
          float shine=strip(x+.83,.07,.68)+.86*strip(x-.86,.055,.73);
          float bevel=1.-smoothstep(.85,.998,n.z);
          float face=.32+.5*shine+satin*.32;
          float edge=.028+.67*spec+.5*glint+.34*fresnel;
          colour=vec3(.97,.989,1.)*mix(face,edge,bevel)*(.34+.66*lit);
        } else if(finish==RESIN){
          float edge=strip(local.y+1.05,.006,.045)*strip(local.z-.1,.002,.022);
          float caustic=strip(local.x+.12,0.,.99);
          colour*=.52;
          colour+=intro*vec3(.14,1.36,.79)*edge*(.08+caustic);
        } else if(finish==BRASS){
          float highlight=strip(r.x+r.y*.46-.55,.09,.46)+key*.56;
          colour=vec3(.93,.54,.16)*(.073+highlight)*(.34+.66*lit)
                +vec3(.36,.44,.33)*pow(key,8.)*lit;
        } else if(finish==CAPACITOR){
          vec2 pos=vec2(local.x+2.36,mod(local.y-.46,.32)-.16);
          float turn=dot(normalize(pos+vec2(.0001)),vec2(.88,.475));
          float edge=smoothstep(.106,.12,length(pos));
          colour=vec3(.94,.97,.99)*(.23+.44*turn*turn+.22*edge+.09*satin)*(.31+.69*lit);
        }
        // Circular tool marks on the face of each fan bearing.
        if(finish==BEARING){
          float h=dot(normalize(local.xy+vec2(.0001)),normalize(r.xy+vec2(.04)));
          colour=vec3(.023+.27*pow(abs(h),9.)+.045*abs(h)+.009*sin(length(local.xy)*870.))*lit;
        }
        colour+=vec3(.04,.068,.07)*max(0.,-r.x)*max(0.,n.y);
        // Mint bounce from the studio, separate from the PC's power state.
        if(intro>0.){
          float socket=length((world.xy-vec2(-.67,1.92))*vec2(.75,1.));
          float bounce=strip(socket-1.42,.0,.78)*smoothstep(.0,.5,world.z);
          float trace=world.z>.001 && world.z<.01 && paint.g>paint.r*1.55
            ? strip(world.x+.65,0.,2.3)*(.36+paint.g) : 0.;
          colour+=intro*vec3(.011,.15,.097)*(.048*bounce+trace);
          // A grazing softbox picks out the fins and the tops of the power stages.
          float graze=strip(r.x-r.y*.19+.16,.01,.28)*max(n.z,0.);
          // Widen and dim highlights on subpixel bevels as they turn.
          float width=.13+min(.52,fwidth(r.z));
          float edge=strip(r.z-.14,0.,width)*.13/width*smoothstep(.0,.45,world.z);
          float reflection=graze*(.32+satin*.12)*lit+edge*.42;
          if(finish==0) colour+=intro*paint.r*vec3(.95,.97,1.)*reflection;
          // A narrow reflection in the dark anodised heatsink above the fins.
          float inlay=strip(world.x+3.73,0.,.09)*strip(world.y-1.66,0.,.96);
          colour+=intro*inlay*vec3(.04,.31,.2)*smoothstep(1.23,1.26,world.z);
        }
        if (power>0.) {
          float fans=min(abs(length(world.xy-vec2(-.67,1.92))-1.05),
              abs(length(vec2(abs(world.x+.17)-1.81,world.y+2.24))-1.05));
          float side = abs(length(vec2(world.x-6.11,abs(world.y)-1.704))-1.51);
          float glow=exp(-fans*5.)*smoothstep(1.7,2.4,world.z)
            +exp(-side*3.8-abs(world.z)*.9)
            +.43*exp(-abs(abs(world.y)-5.13)*1.3);
          colour+=power*vec3(.02,.49,.32)*(.021+glow*.46);
          // Light diffuses through the fan blades. Radial falloff keeps the
          // mechanical bearing and the separation between vanes legible.
          if(finish==BLADE){
            float radius=length(local.xy);
            float chassis=smoothstep(3.92,4.52,max(abs(world.x),abs(world.y)));
            float diffuser=.15+.85*chassis;
            vec3 led=mix(vec3(.015,.42,.29),vec3(.32,1.05,.74),smoothstep(.41,1.04,radius));
            colour+=power*led*diffuser*(.24+.56*smoothstep(.22,1.,radius))*(.58+.42*abs(dot(n,view)));
          }
        }
        // Vent holes in the rear slot covers.
        if(finish==VENT){
          vec2 grid=world.zy*vec2(7.,6.);
          grid.x+=.5*mod(floor(grid.y),2.);
          float hole=1.-smoothstep(.19,.31,length(fract(grid)-.5));
          colour=mix(colour,vec3(.007,.017,.024)+power*vec3(.07,.38,.26),hole);
        }
        if(paint.g>paint.r*1.55 && local.z<.01 && local.z>0.){
          float path=abs(local.y+.22*local.x-sweep);
          colour+=vec3(.03,.54,.38)*(1.-smoothstep(.0,.7,path));
        }
        if(finish==TRIM){
          float reflection=strip(world.y-1.72,.035,.91);
          colour=mix(vec3(.025,.038,.038),vec3(.39,1.55,.88),power);
          colour+=intro*vec3(.19,1.06,.64)*reflection;
        }
        gl_FragColor=vec4(pow(max(colour,vec3(0.)),vec3(.56)),1.);
      }`,
  });
  const glass = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 pane;
      varying vec3 normalView, eye;
      void main(){
        pane=uv;
        normalView=normalMatrix*normal;
        vec4 v=modelViewMatrix*vec4(position,1.);
        eye=-v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `varying vec2 pane;
      varying vec3 normalView, eye;
      void main(){
        vec3 v=normalize(eye);
        float fresnel=pow(1.-abs(dot(v,normalView)),3.);
        vec3 reflected=reflect(-v,normalView);
        float studio=1.-smoothstep(.01,.17,abs(reflected.x+.58*reflected.y-.95));
        float seam=min(pane.x,1.-pane.x)/max(.0001,fwidth(pane.x));
        float bevel=1.-smoothstep(.12,1.24,seam);
        vec3 tint=mix(vec3(.08,.15,.16),vec3(.79,.94,.96),max(bevel,studio*.61));
        gl_FragColor=vec4(tint,.042+.28*fresnel+.55*bevel+.085*studio);
      }`,
  });
  const halo = buildHalos(power, 'case');
  const rim = buildHalos(intro, 'processor');
  rim.position.set(0, -1.063, 0.114);
  rim.rotation.set(0.82, 0, Math.PI / 2);
  // Only the main camera sees light spill. It never casts a shadow.
  halo.layers.set(1);
  rim.layers.set(1);
  scene.add(halo);
  let previous = -1;
  return {
    material,
    glass,
    rim,
    setIntro(value: number) {
      intro.value = value;
      rim.visible = value > 0;
    },
    shadow(clock: number) {
      if (previous === clock) return;
      previous = clock;
      scene.overrideMaterial = silhouette;
      renderer.setRenderTarget(depth);
      renderer.render(scene, light);
      renderer.setRenderTarget(null);
      scene.overrideMaterial = null;
    },
    illuminate(value: number) {
      power.value = value;
      halo.visible = value > 0;
    },
    dispose() {
      depth.dispose();
      grain.dispose();
      silhouette.dispose();
      halo.material.dispose();
      rim.material.dispose();
      material.dispose();
      glass.dispose();
    },
  };
}

// Only one additive mesh is visible at a time, with no full-screen bloom pass.
function buildHalos(power: { value: number }, part: 'processor' | 'case') {
  const vertices: number[] = [],
    coords: number[] = [];
  function area(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    ring = false,
  ) {
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      vertices.push(x + u * w, y + v * h, z);
      coords.push(u, v, ring ? 1 : 0);
    }
  }
  if (part === 'processor') {
    area(0, 0, 0, 0.25, 1.05);
  } else {
    for (const s of [-1, 1]) {
      area(-0.17 + s * 1.81, -2.24, 3.31, 1.52, 1.52, true);
      area(6.11, s * 1.704, 0.53, 2.16, 2.16, true);
    }
    area(-0.67, 1.92, 2.46, 1.52, 1.52, true);
    for (const x of [1.84, 2.84]) area(x, 2.03, 2.185, 0.4, 2.07);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geo.setAttribute('coord', new Float32BufferAttribute(coords, 3));
  return new Mesh(
    geo,
    new ShaderMaterial({
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      uniforms: { power, falloff: { value: part === 'processor' ? 0 : 0.91 } },
      vertexShader: `attribute vec3 coord;varying vec3 uvw;
      void main(){uvw=coord;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float power,falloff; varying vec3 uvw;
      void main(){
       float d=uvw.z>.5?abs(length(uvw.xy)-.695)*3.:abs(uvw.x);
       float a=exp(-d*4.)*(1.-smoothstep(falloff,1.,abs(uvw.y)));
       gl_FragColor=vec4(.11,.98,.62,power*a*.72);
      }`,
    }),
  );
}
