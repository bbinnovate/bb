// Ink renderer: draws a flat-shaded 3D scene as a wobbling pen drawing.
// Pass 1 writes colour + hatching and normal + depth + part id. Pass 2 finds
// the edges between parts and inks them.
import * as T from "three";
T.ColorManagement.enabled = false;

const col = (h) => ({ value: new T.Color(h) });
export const U = {
  uPaper: col("#ffffff"),
  uInk: col("#12100c"),
  uAccent: col("#fab31e"),
  uSolid: col("#12100c"),
  uNight: { value: 0 },
  uTime: { value: 0 },
  uHs: { value: 0.01 },
  uBite: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 0)) },
};

// How far a bite reaches in a direction: a sphere with a scalloped, toothy rim.
const BITE = `uniform vec4 uBite[5];
float reach(vec3 d, float r){ return r - .05*r*sin(atan(d.y,d.x)*8.)*smoothstep(.25,.8,length(d.xy)); }`;
/** Turns a world point into each part's own space: bottom, thecha, vada, top. */
export const INV = [0, 1, 2, 3].map(() => new T.Matrix4());
const VERT = `${BITE} uniform int uI;
in float aId; out vec3 vW, vN, vWN, vL; out vec2 vUv; out float vD; flat out float vId;
void main(){
  vec4 w = modelMatrix * vec4(position,1.);
#if KIND==23
  w = vec4(uBite[uI].xyz + position*reach(position,uBite[uI].w), 1.);
#endif
  vec4 mv = viewMatrix * w;
  vL = position; vW = w.xyz; vUv = uv; vD = -mv.z; vId = aId;
  vWN = mat3(modelMatrix) * normal; vN = mat3(viewMatrix) * vWN;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = `
precision highp float;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGeo;
in vec3 vW, vN, vWN, vL; in vec2 vUv; in float vD; flat in float vId;
uniform vec3 uPaper, uInk, uAccent, uSolid; const vec3 uPaper0=vec3(1.), uFried=vec3(.80,.46,.05), uToast=vec3(.96,.80,.52); uniform float uNight, uTime, uHs;
uniform sampler2D uA, uB; uniform float uF, uShade; uniform int uI; uniform mat4 uInv[4]; ${BITE}
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
bool eaten(vec3 p, int skip){ for(int i=0;i<5;i++){ if(i==skip||uBite[i].w<=0.) continue; vec3 d=p-uBite[i].xyz; float l=length(d); if(l<reach(d/max(l,1e-4),uBite[i].w)) return true; } return false; }
// is a point inside the food? These repeat the shapes built in city.js, so a cut can be filled in
float dots(vec2 q, float r, float keep){ vec2 g=floor(q), o=vec2(h2(g),h2(g+7.))*.5+.25; return (1.-smoothstep(r,r+.07,length(fract(q)-o)))*step(keep,h2(g+3.)); }
bool inVada(vec3 p, float k){ p.y/=.66; float r=length(p); vec3 q=p/max(r,1e-4)*1.12; return r < 1.12*k*(1.+.035*(sin(q.x*7.+q.z*3.)*sin(q.y*8.+1.)+.5*sin(q.z*11.-q.x*5.))); }
bool inBun(vec3 p, float k, bool top){ p/=k; vec2 a=pow(abs(p.xz)/1.42,vec2(3.2258)); float r=pow(a.x+a.y,.31/.72), h=sqrt(max(0.,1.-r*r)); return r<1. && (top ? p.y>-.1*h && p.y<pow(h,.85)*.72 : p.y<.06*h && p.y>-pow(h,.6)*.4); }
float strokes(float c, float d, float dens){
  c += sin(c*1.7+vW.y*.9+vW.x*.4)*.035*d*uHs*8.;
  float lv = log2(max(d*uHs*dens,.0001)), l0 = floor(lv), f = lv-l0, x = c/exp2(l0);
  float r = floor(x+.5), k = abs(x-r), w = fwidth(x);
  float odd = mod(abs(r),2.);
  return (1.-smoothstep(.13,.13+w*1.4,k)) * mix(1.,1.-f,odd);
}
void main(){
  vec3 N = normalize(vWN), V = normalize(vN);
  if(!gl_FrontFacing){ N=-N; V=-V; }
  vec3 c = uPaper; float id = vId, dep = vD, hat = 0.;
  float ndl = dot(N, normalize(vec3(-.55,.75,.42)));
  float shade = uShade * smoothstep(.22,-.35,ndl);
#if KIND==1
  c = uAccent;
#elif KIND==2
  c = uSolid; shade = 0.;
#elif KIND==3
  c = uInk; shade = 0.;
#elif KIND==4
  c = texture(uA, vUv).rgb; shade = 0.;
#elif KIND==5
  float a = texture(uA, vUv).a; if(a<.42) discard; c = uInk; id = -1.; shade = 0.;
#elif KIND==6
  if(vUv.x>-50.){
    vec2 f=fract(vUv), k=floor(vUv); float fw=max(fwidth(vUv.x),fwidth(vUv.y));
    float ty=floor(h1(vId)*3.);
    vec4 r = ty<1. ? vec4(.24,.28,.76,.8) : ty<2. ? vec4(.07,.36,.93,.8) : vec4(.3,.14,.7,.88);
    bool in_ = f.x>r.x&&f.x<r.z&&f.y>r.y&&f.y<r.w;
    float h=h2(k+vId*31.);
    if(in_ && fw<.42){
      id = fract(vId+.13+.5*h2(k.yx+3.)); if(id<.01) id+=.02;
      if(fw<.14 && f.x>(r.x+r.z)*.5) id += .011;
      shade = h>.62 ? 1. : 0.;
      if(h < uNight*.5){ c = uAccent; shade = 0.; }
    } else if(in_ && h<uNight*.5) c = mix(uPaper,uAccent,.55);
  }
#elif KIND==7
  float n=26., x=vUv.x*n, k=floor(x), t=fract(x);
  float p=clamp(uF*1.7-(k/n)*.7,0.,1.); p=p*p*(3.-2.*p);
  vec3 cb=texture(uB,vec2((k+t/max(p,.001))/n,vUv.y)).rgb, ca=texture(uA,vec2((k+(t-p)/max(1.-p,.001))/n,vUv.y)).rgb;
  float on = step(.002,p)*step(p,.998);
  c = t<p ? cb : ca;
  if(on<.5) c = p<.5 ? texture(uA,vUv).rgb : texture(uB,vUv).rgb;
  id += on*(.05+.1*fract(k*.37)+(t<p?.05:0.));
  shade = on*sin(p*3.14159)*(t<p?.9:.25);
#elif KIND==8
  float fx=fwidth(vUv.x);
  float dash=step(fract(vUv.y/7.),.45)*(1.-smoothstep(.08,.08+fx*1.5,abs(abs(vUv.x)-.0)));
  float side=1.-smoothstep(.06,.06+fx*1.5,abs(abs(vUv.x)-6.1));
  float scr=step(.985,h2(floor(vec2(vUv.x*1.6,vUv.y*.35))))*(1.-smoothstep(.05,.05+fx*1.5,abs(fract(vUv.x*1.6)-.5)/1.6))*step(vD,60.);
  hat=max(max(dash,side),scr*.7); shade=0.;
#elif KIND==9
  float lv=log2(max(vD*vD*uHs*.09,.02)), l0=floor(lv), sp=exp2(l0);
  float y=vW.z/sp+sin(vW.x*.25/sp+uTime*.8)*.12, ry=floor(y+.5);
  float dash2=smoothstep(.62,.72,.5+.5*sin(vW.x*(.32+.2*h1(ry))/sqrt(sp)+h1(ry)*40.+uTime*(.3+h1(ry+5.)*.4)))*step(.45,h1(ry+2.));
  hat=(1.-smoothstep(.07,.07+fwidth(y)*1.3,abs(y-ry)))*dash2*mix(1.,1.-(lv-l0),mod(abs(ry),2.)); shade=0.;
#elif KIND==10
  c = mix(uPaper,uAccent,smoothstep(.3,.7,uNight));
#elif KIND==11
  c = uAccent; dep = 40.; shade = 0.;
#elif KIND==12
  c = fract(vUv.y/3.)<.5 ? uAccent : uSolid; shade = 0.; id += fract(vUv.y/3.)<.5 ? .02 : 0.;
#elif KIND==23
  // the cut face: the inside of a bite, wherever it passes through food
  if(eaten(vW,uI)) discard;
  vec3 b=(uInv[0]*vec4(vW,1.)).xyz, d=(uInv[2]*vec4(vW,1.)).xyz, t=(uInv[3]*vec4(vW,1.)).xyz; shade=0.;
  if(inVada(d,1.)){ if(inVada(d,.91)){ c=uAccent; id=.61; hat=dots(vW.xy*7.,.1,.35); } else { c=uFried; id=.66; } }
  else if(inVada(d,1.09)&&d.y<-.05){ c=uSolid; id=.71; }
  else if(inBun(t,1.,true)){ bool in_=inBun(t,.95,true); c=in_||t.y<.3?uPaper0:uToast; id=in_?.76:.79; if(in_) hat=dots(vW.xy*9.+3.,.05,.45); }
  else if(inBun(b,1.,false)){ c=uPaper0; id=.83; hat=dots(vW.xy*9.,.05,.45); }
  else discard;
#elif KIND>=20
  // food. A bite takes the skin away here; the cut face itself is drawn by kind 23
  if(!gl_FrontFacing || eaten(vW,-1)) discard;
  #if KIND==20
    c = vL.y>.34 ? uToast : uPaper0;
  #elif KIND==21
    c = uFried; vec2 pq=vec2(atan(vL.z,vL.x)*6.,vL.y*8.); hat=dots(pq,.07,.45);
  #elif KIND==22
    c = uSolid; shade=0.;
  #endif
#endif
  if(shade>.02){
    vec3 a=abs(N); vec2 q = a.y>.7 ? vW.xz : a.x>a.z ? vW.zy : vW.xy;
    hat = max(hat, strokes((q.x+q.y)*.7071, vD, 1.) * smoothstep(.0,.5,shade));
    if(shade>.85) hat = max(hat, strokes((q.x-q.y)*.7071, vD, 1.3)*.9);
  }
  oCol = vec4(c, hat); oGeo = vec4(V.xy, dep, id);
}`;

const blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
blank.needsUpdate = true;
export const KIND = {
  paper: 0,
  accent: 1,
  solid: 2,
  ink: 3,
  map: 4,
  inkmap: 5,
  facade: 6,
  slats: 7,
  road: 8,
  water: 9,
  lamp: 10,
  sun: 11,
  kerb: 12,
  pav: 20,
  vada: 21,
  thecha: 22,
  cut: 23,
};
let cache = {};
// called on unmount, so a later visit to the page starts clean
export const release = () => {
  Object.values(cache).forEach((m) => m.dispose());
  cache = {};
  penMat.dispose();
  seed = 7;
};
export function mat(kind, own) {
  if (!own && cache[kind]) return cache[kind];
  const m = new T.ShaderMaterial({
    glslVersion: T.GLSL3,
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: T.DoubleSide,
    defines: { KIND: KIND[kind] },
    uniforms: {
      ...U,
      uA: { value: blank },
      uB: { value: blank },
      uF: { value: 0 },
      uShade: { value: 1 },
      uI: { value: 0 },
      uInv: { value: INV },
      ...own,
    },
  });
  if (!own) cache[kind] = m;
  return m;
}

// Pen strokes: segments with a minimum width in pixels, for cables, wires and struts.
const penMat = new T.ShaderMaterial({
  glslVersion: T.GLSL3,
  side: T.DoubleSide,
  uniforms: {
    ...U,
    uRes: { value: new T.Vector2(1, 1) },
    uMin: { value: 1.4 },
    uSway: { value: 0 },
  },
  vertexShader: `in vec3 aB; in vec3 aS; uniform vec2 uRes; uniform float uMin,uTime,uSway; out float vD;
  void main(){
    vec3 pa=position, pb=aB;
    pa.x+=uSway*sin(pa.y*2.4-uTime*2.2+pa.z*3.)*max(pa.y,0.)*.12; pb.x+=uSway*sin(pb.y*2.4-uTime*2.2+pb.z*3.)*max(pb.y,0.)*.12;
    vec4 a=modelViewMatrix*vec4(pa,1.), b=modelViewMatrix*vec4(pb,1.); float n=-.3;
    if(a.z>n&&b.z>n){ gl_Position=vec4(2.,2.,2.,1.); vD=1.; return; }
    if(a.z>n) a=mix(b,a,(b.z-n)/(b.z-a.z)); if(b.z>n) b=mix(a,b,(a.z-n)/(a.z-b.z));
    vec4 ca=projectionMatrix*a, cb=projectionMatrix*b, c=aS.x<.5?ca:cb; float d=aS.x<.5?-a.z:-b.z;
    vec2 dir=(cb.xy/cb.w-ca.xy/ca.w)*uRes; float l=length(dir); dir=l>1e-4?dir/l:vec2(1.,0.);
    float px=max(uMin, aS.z*projectionMatrix[1][1]*uRes.y*.5/d);
    c.xy+=vec2(-dir.y,dir.x)*aS.y*px/uRes*c.w; c.z-=.0004*c.w; gl_Position=c; vD=d;
  }`,
  fragmentShader: `precision highp float; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGeo; in float vD; uniform vec3 uInk;
  void main(){ oCol=vec4(uInk,0.); oGeo=vec4(0.,0.,vD,-1.); }`,
});
export class Pen {
  constructor() {
    this.a = [];
    this.b = [];
    this.s = [];
    this.x = [];
  }
  line(a, b, w = 0.05) {
    const k = this.a.length / 3;
    for (const [e, sd] of [
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 1],
    ]) {
      this.a.push(...a);
      this.b.push(...b);
      this.s.push(e, sd, w);
    }
    this.x.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  }
  poly(pts, w) {
    for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i], w);
  }
  mesh(sway) {
    const g = new T.BufferGeometry(),
      f = (n, v) => g.setAttribute(n, new T.Float32BufferAttribute(v, 3));
    f("position", this.a);
    f("aB", this.b);
    f("aS", this.s);
    g.setIndex(this.x);
    let m = penMat;
    if (sway) {
      m = penMat.clone();
      m.uniforms = {
        ...penMat.uniforms,
        uSway: { value: sway },
        uMin: { value: 2.6 },
      };
    }
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    return o;
  }
}

// Collects many parts into one draw call. Each part keeps its own id, so it gets its own outline.
let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export class Batch {
  constructor() {
    this.p = [];
    this.n = [];
    this.u = [];
    this.i = [];
  }
  add(g, m, id = 0.02 + rnd() * 0.9) {
    g = g.index ? g.toNonIndexed() : g.clone();
    if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array,
      N = g.attributes.normal.array,
      V = g.attributes.uv ? g.attributes.uv.array : [];
    for (let i = 0; i < P.length; i++) {
      this.p.push(P[i]);
      this.n.push(N[i]);
    }
    for (let i = 0; i < P.length / 3; i++) {
      this.u.push(V[i * 2] || 0, V[i * 2 + 1] || 0);
      this.i.push(id);
    }
    return this;
  }
  mesh(m) {
    const g = new T.BufferGeometry(),
      f = (n, v, k) => g.setAttribute(n, new T.Float32BufferAttribute(v, k));
    f("position", this.p, 3);
    f("normal", this.n, 3);
    f("uv", this.u, 2);
    f("aId", this.i, 1);
    this.p = this.n = this.u = this.i = null;
    return new T.Mesh(g, m);
  }
}
export const M = (
  x = 0,
  y = 0,
  z = 0,
  ry = 0,
  rx = 0,
  rz = 0,
  sx = 1,
  sy = sx,
  sz = sx,
) =>
  new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
    new T.Vector3(sx, sy, sz),
  );

const COMP = `
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D tC,tG; uniform vec2 uRes; uniform float uR,uBoil,uDraw,uFog,uTwo;
uniform vec3 uPaper;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
vec3 nn(vec2 n){ return vec3(n,sqrt(max(0.,1.-dot(n,n)))); }
vec2 edge(vec2 uv){
  vec4 c=texture(tG,uv); float s=0., z=c.a==0.?1e4:c.z; vec3 n=nn(c.xy);
  if(c.a<0.) return vec2(0.,z);
  for(int i=0;i<8;i++){
    float a=float(i)*.785398; vec4 g=texture(tG,uv+vec2(cos(a),sin(a))*uR/uRes);
    if(g.a<0.) continue;
    float e=step(.004,abs(g.a-c.a));
    if(e<.5&&c.a>0.){ e=step(.3,1.-dot(n,nn(g.xy))); if(n.z>.3) e=max(e,step(.07*c.z,abs(g.z-c.z))); }
    s+=e; if(g.a>0.) z=min(z,g.z);
  }
  return vec2(smoothstep(.06,.5,s/8.),z);
}
void main(){
  vec2 px=vUv*uRes, q=px/(uR*62.);
  vec2 w1=vec2(ns(q+uBoil*7.),ns(q+31.+uBoil*5.))-.5, w2=vec2(ns(q*1.6+63.+uBoil*3.),ns(q*1.6+91.+uBoil*9.))-.5;
  vec4 g=texture(tG,vUv), c=texture(tC,vUv);
  float sky=step(g.a,0.)*step(0.,g.a);
  vec3 fill=mix(c.rgb,uPaper,sky);
  float far=sky>.5?0.:1.-exp(-max(g.z-60.,0.)/(uFog*2.2)); fill=mix(fill,uPaper,far);
  float m=ns(vUv*vec2(7.,5.))*.45+length((vUv-vec2(.55,.45))*vec2(1.2,1.))*.75;
  float ink=smoothstep(m,m+.12,uDraw*1.35), paint=smoothstep(m,m+.3,uDraw*1.6-.35);
  fill=mix(uPaper,fill,g.a<0.?ink:paint);
  vec2 e=edge(vUv+w1*uR*3.2/uRes); float l=e.x*(.74+.26*ns(px/(uR*9.)+5.)), z=e.y;
  if(uTwo>.5){ vec2 e2=edge(vUv+w2*uR*5./uRes); l=max(l,e2.x*.5*ns(px/(uR*14.))*1.6); z=min(z,e2.y); }
  float ht=texture(tC,vUv+w2*uR*2./uRes).a*(1.-sky)*.82;
  l=max(l*max(exp(-z/uFog),.1), ht*max(exp(-g.z/uFog),.0));
  float lum=dot(fill,vec3(.3,.59,.11));
  vec3 lc=lum<.3?vec3(1.,.99,.96):vec3(.07,.063,.047);
  vec3 r=mix(fill,lc,clamp(l,0.,1.)*ink);
  r+=(h2(px+uBoil)-.5)*.018;
  o=vec4(r,1.);
}`;

/** Gives the browser a turn: to scroll, tap or paint. */
export const rest = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));

export class Ink {
  constructor(canvas, phone) {
    this.r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
      alpha: false,
    });
    if (
      !this.r.capabilities.isWebGL2 ||
      (!this.r.extensions.has("EXT_color_buffer_float") &&
        !this.r.extensions.has("EXT_color_buffer_half_float"))
    )
      throw Error("no float targets");
    this.r.outputColorSpace = T.LinearSRGBColorSpace;
    this.r.autoClear = true;
    this.r.setClearColor(0, 0);
    this.rt = new T.WebGLRenderTarget(4, 4, {
      count: 2,
      type: T.HalfFloatType,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    });
    this.u = {
      tC: { value: this.rt.textures[0] },
      tG: { value: this.rt.textures[1] },
      uRes: { value: penMat.uniforms.uRes.value },
      uR: { value: 1 },
      uBoil: { value: 0 },
      uDraw: { value: 0 },
      uFog: { value: 300 },
      uTwo: { value: phone ? 0 : 1 },
      uPaper: U.uPaper,
    };
    const q = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        glslVersion: T.GLSL3,
        uniforms: this.u,
        depthTest: false,
        depthWrite: false,
        vertexShader:
          "out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
        fragmentShader: COMP,
      }),
    );
    q.frustumCulled = false;
    this.q = new T.Scene();
    this.q.add(q);
    this.qc = new T.Camera();
    this.dpr = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2);
  }
  size(w, h) {
    this.w = w;
    this.h = h;
    this.r.setPixelRatio(this.dpr);
    this.r.setSize(w, h, false);
    const W = Math.floor(w * this.dpr),
      H = Math.floor(h * this.dpr);
    this.rt.setSize(W, H);
    this.u.uRes.value.set(W, H);
    this.u.uR.value = Math.max(0.85, this.dpr * 0.82);
    penMat.uniforms.uMin.value = Math.max(0.8, this.dpr * 0.75);
  }
  dispose() {
    this.rt.dispose();
    this.r.dispose();
    this.r.forceContextLoss();
  }
  // Shaders compile in the background and pictures go up one at a time, so the page never locks
  // up while a scene gets ready. Three's own compileAsync throws if the page closes meanwhile.
  async prepare(scene, cam, signal) {
    const pics = new Set();
    scene.traverse((o) => {
      for (const k of ["uA", "uB"]) {
        const t = o.material?.uniforms?.[k]?.value;
        if (t) pics.add(t);
      }
    });
    this.r.setRenderTarget(this.rt);
    const left = this.r.compile(scene, cam);
    this.r.setRenderTarget(null);
    this.r.compile(this.q, this.qc).forEach((m) => left.add(m));
    for (const t of pics) {
      await rest();
      if (signal.aborted) return;
      this.r.initTexture(t);
    }
    for (;;) {
      left.forEach((m) => {
        if (this.r.properties.get(m).currentProgram.isReady()) left.delete(m);
      });
      if (!left.size) return;
      await rest(10);
      if (signal.aborted) return;
    }
  }
  draw(scene, cam) {
    U.uHs.value = ((2 * Math.tan((cam.fov * Math.PI) / 360)) / this.h) * 6.5;
    this.r.setRenderTarget(this.rt);
    this.r.render(scene, cam);
    this.r.setRenderTarget(null);
    this.r.render(this.q, this.qc);
  }
}
export { T };
