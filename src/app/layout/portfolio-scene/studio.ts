import {
  AdditiveBlending,
  BufferGeometry,
  DepthTexture,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  MeshDepthMaterial,
  NearestFilter,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

// The light covers the fixed motherboard, including the space in front of it.
// Cache its depth pass while the camera moves around a stationary assembly.
export function createStudio(renderer: WebGLRenderer, scene: Scene) {
  const size = renderer.domElement.clientWidth < 700 ? 768 : 1280;
  const light = new OrthographicCamera(-8, 10, 10, -8, 1, 44);
  light.position.set(-7, 12, 17);
  light.lookAt(0, -1, 0);
  light.updateMatrixWorld();
  const depth = new WebGLRenderTarget(size, size, {
    depthTexture: new DepthTexture(size, size),
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });
  const silhouette = new MeshDepthMaterial();
  const power = { value: 0 };
  const material = new ShaderMaterial({
    uniforms: {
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
      attribute vec3 tint;
      uniform mat4 lightMatrix;
      varying vec3 vN, paint, local, world, shadow;
      void main() {
        local = position;
        paint = tint;
        world = (modelMatrix * vec4(position,1.)).xyz;
        vN = mat3(modelMatrix)*normal;
        shadow = (lightMatrix * vec4(world + vN*.016,1.)).xyz*.5+.5;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }
    `,
    fragmentShader: `
      varying vec3 vN, paint, local, world, shadow;
      uniform float power,sweep,pixel;
      uniform sampler2D depthMap;

      float visibility(){
        float sum=0.;
        float slope=min(.002,abs(dFdx(shadow.z))+abs(dFdy(shadow.z)));
        if(any(greaterThan(abs(shadow-.5),vec3(.5))))return 1.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          float d=textureLod(depthMap,shadow.xy+vec2(float(i),float(j))*pixel*1.35,0.).r;
          sum+=smoothstep(-.0008,.0008,d-shadow.z+.0005+slope*.4);
        }
        return sum/9.;
      }
      float grain(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.1031);
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float strip(float x,float width,float blur){
        return 1.-smoothstep(width,width+blur,abs(x));
      }
      void main(){
        vec3 n=normalize(vN);
        vec3 view=normalize(cameraPosition-world);
        vec3 r=reflect(-view,n);
        float key=max(dot(n,normalize(vec3(-7.,13.,17.))),0.);
        float fresnel=pow(1.-clamp(dot(n,view),0.,1.),4.);
        float metal=smoothstep(.22,.62,paint.r);
        float ao=mix(.63,1.,smoothstep(.0,.54,world.z));
        float lit=visibility();
        float satin=grain(floor(local.xy*vec2(8.,520.)))-.5;
        float fine=grain(floor(local.xy*760.))-.5;
        float brush=(satin*.13+fine*.052)*metal;
        // Two soft boxes and a narrow rim reflected across the machined edges.
        float panel=strip(r.x+.31*r.y-.16-.042*world.x,.035,.43);
        float ceiling=strip(r.y-.67-r.x*.24,.08,.19);
        float fill=strip(r.x+r.y*.45+.64,.025,.13);
        float spec=panel*.57+ceiling*.84+fill*.62;
        vec3 base=pow(paint,vec3(1.45));
        vec3 reflection=mix(vec3(.045),paint*.83,metal);
        vec3 colour=base*(.24+.32*key*lit+.08*n.y+brush)
          + reflection*spec*(.24+.76*lit);
        colour+=vec3(.28,.34,.36)*fresnel*(.26+spec);
        colour*=ao*mix(.52,1.,lit);
        if(paint.r>.66 && metal>.9) {
          float band = abs(r.x+.28*r.y-.19);
          colour *= .63+.23*smoothstep(.03,.42,band);
          colour += vec3(.048)*satin;
        }
        // Circular tool marks on the face of each fan bearing.
        if(abs(paint.r-.33333)<.002 && abs(paint.b-.34118)<.002){
          float h=dot(normalize(local.xy+vec2(.0001)),normalize(r.xy+vec2(.04)));
          colour=vec3(.023+.27*pow(abs(h),9.)+.045*abs(h)+.009*sin(length(local.xy)*870.))*lit;
        }
        colour+=vec3(.04,.068,.07)*max(0.,-r.x)*max(0.,n.y);
        float fans=min(abs(length(world.xy-vec2(-.67,1.92))-1.05),
            abs(length(vec2(abs(world.x+.17)-1.81,world.y+2.24))-1.05));
        // Vent holes in the rear slot covers.
        if (abs(paint.r-.09804)<.001 && abs(paint.b-.113725)<.001) {
          vec2 grid=world.zy*vec2(7.,6.);
          grid.x+=.5*mod(floor(grid.y),2.);
          float hole=1.-smoothstep(.19,.31,length(fract(grid)-.5));
          colour=mix(colour,vec3(.007,.017,.024)+power*vec3(.07,.38,.26),hole);
        }
        float side = abs(length(vec2(world.x-6.11,abs(world.y)-1.704))-1.51);
        float glow=exp(-fans*5.)*smoothstep(1.7,2.4,world.z)
          +exp(-side*3.8-abs(world.z)*.9)
          +.43*exp(-abs(abs(world.y)-5.13)*1.3);
        colour+=power*vec3(.02,.49,.32)*(.021+glow*.46);
        // Light diffuses through the fan blades. Radial falloff keeps the
        // mechanical bearing and the separation between vanes legible.
        if(abs(paint.r-.15294)<.001 && abs(paint.b-.16863)<.001){
          float radius=length(local.xy);
          float chassis=smoothstep(3.92,4.52,max(abs(world.x),abs(world.y)));
          float diffuser=.15+.85*chassis;
          vec3 led=mix(vec3(.015,.42,.29),vec3(.32,1.05,.74),smoothstep(.41,1.04,radius));
          colour+=power*led*diffuser*(.24+.56*smoothstep(.22,1.,radius))*(.58+.42*abs(dot(n,view)));
        }
        if(paint.g>paint.r*1.55 && local.z<.01 && local.z>0.){
          float path=abs(local.y+.22*local.x-sweep);
          colour+=vec3(.03,.54,.38)*(1.-smoothstep(.0,.7,path));
        }
        if(paint.g>.99) colour=mix(vec3(.025,.038,.038),vec3(.39,1.55,.88),power);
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
  const halo = buildHalos(power);
  scene.add(halo);
  let previous = -1;
  return {
    material,
    glass,
    shadow(clock: number) {
      if (previous === clock) return;
      previous = clock;
      scene.overrideMaterial = silhouette;
      const showLights = halo.visible;
      halo.visible = false;
      renderer.setRenderTarget(depth);
      renderer.render(scene, light);
      renderer.setRenderTarget(null);
      scene.overrideMaterial = null;
      halo.visible = showLights;
    },
    illuminate(value: number) {
      power.value = value;
      halo.visible = value > 0;
    },
    dispose() {
      depth.dispose();
      silhouette.dispose();
      halo.material.dispose();
      material.dispose();
      glass.dispose();
    },
  };
}

// Light spill uses a single additive mesh, with no full-screen bloom pass.
function buildHalos(power: { value: number }) {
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
  for (const s of [-1, 1]) {
    area(-0.17 + s * 1.81, -2.24, 3.31, 1.52, 1.52, true);
    area(6.11, s * 1.704, 0.53, 2.16, 2.16, true);
  }
  area(-0.67, 1.92, 2.46, 1.52, 1.52, true);
  for (const x of [1.84, 2.84]) area(x, 2.03, 2.185, 0.4, 2.07);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geo.setAttribute('coord', new Float32BufferAttribute(coords, 3));
  return new Mesh(
    geo,
    new ShaderMaterial({
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      uniforms: { power },
      vertexShader: `attribute vec3 coord;varying vec3 uvw;
      void main(){uvw=coord;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float power; varying vec3 uvw;
      void main(){
       float d=uvw.z>.5?abs(length(uvw.xy)-.695)*3.:abs(uvw.x);
       float a=exp(-d*4.)*(1.-smoothstep(.91,1.,abs(uvw.y)));
       gl_FragColor=vec4(.11,.98,.62,power*a*.72);
      }`,
    }),
  );
}
