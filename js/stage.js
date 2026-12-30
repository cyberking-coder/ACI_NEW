/* The 3D stage: one fixed canvas behind the page.
   A glass figure (female <-> male morph) stands in a nine-petal lotus. app.js tells the
   stage what to show with Stage.set({...}); every value eases towards its target.      */
import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Mesh, Points, Vector3, PlaneGeometry, BackSide, FrontSide, DoubleSide, MathUtils } from '../vendor/three.min.js';

const canvas = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const IDS = DIMENSIONS.map(d => d.id);
const hex = h => new Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
const COLORS = DIMENSIONS.map(d => hex(d.color));
const DEFAULT_GLOW = '#7cc9ab';

/* Where the camera goes for each dimension: yaw and pitch in degrees, then distance. */
const VIEW = {
  physical: [26, 4, 2.3], emotional: [20, 3, 1.75], mental: [24, 5, 1.35], intellectual: [-52, 5, 1.35], spiritual: [28, 34, 1.6],
  social: [-24, -5, 1.4], occupational: [-34, 8, 1.6], financial: [-14, 3, 1.9], environmental: [34, 27, 1.9],
};
const BORROW = { women: 'financial', senior: 'physical' };   // the two extra assessments reuse a body point

const NOISE = `float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

/* Values shared by every shader. "live" is what is on screen, "goal" is where it is heading. */
const U = {
  uTime: { value: 0 }, uSex: { value: 0 }, uNight: { value: 0 }, uTurb: { value: 0 }, uGlow: { value: hex(DEFAULT_GLOW) }, uBody: { value: 0 },
  uFocus: { value: new Vector3() }, uFocusOn: { value: 0 }, uOpen: { value: 0 }, uLotus: { value: 1 }, uChart: { value: 0 }, uPx: { value: 1 },
  uScore: { value: IDS.map(() => 1) }, uLit: { value: IDS.map(() => 1) }, uHover: { value: -1 }, uCol: { value: COLORS },
  uCenter: { value: [0, 0] }, uAspect: { value: 1 },
};
const mat = (vertexShader, fragmentShader, o = {}) => new ShaderMaterial({ uniforms: U, vertexShader, fragmentShader, transparent: true, depthWrite: false, ...o });

/* ---------- backdrop: mist, a coloured glow behind the figure, thin rings ---------- */
const backdrop = () => {
  const m = new Mesh(new PlaneGeometry(2, 2), mat(`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,1.,1.);}`, `
varying vec2 p;uniform float uTime,uNight,uAspect,uTurb;uniform vec3 uGlow;uniform vec2 uCenter;${NOISE}
void main(){vec2 q=(p-uCenter)*vec2(uAspect,1.);float w=vn(vec3(q*1.1,uTime*.09))-.5;float d=length(q*vec2(1.,.86))+w*.34;
vec3 day=mix(vec3(.957,.975,.962),vec3(.90,.945,.925),smoothstep(1.,-1.,p.y));
float g=smoothstep(1.5,.05,d);vec3 c=mix(day,mix(uGlow,vec3(1.),.12),g*.86);c=mix(c,vec3(1.),smoothstep(.62,.0,d)*.2);
vec3 nt=mix(vec3(.028,.085,.082),vec3(.06,.17,.155),smoothstep(1.,-1.,p.y));nt=mix(nt,uGlow*.62,g*.62);
vec2 s=p*vec2(uAspect,1.)*46.;float st=h1(vec3(floor(s),1.));st=step(.986,st)*smoothstep(.22,.0,length(fract(s)-.5))*(.55+.45*sin(uTime*1.3+st*900.));nt+=st*.8*(1.-g*.8);
c=mix(c,nt,uNight);
float r=length(q);for(int i=0;i<3;i++){float k=fract(uTime*.035+float(i)/3.);float R=.35+k*1.5;c+=mix(.22,.10,uNight)*smoothstep(.0045,.0,abs(r-R))*sin(k*3.1416);}
c+=(h1(vec3(gl_FragCoord.xy,1.))-.5)*.012;gl_FragColor=vec4(c,1.);}`, { transparent: false, depthTest: false }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
};

/* ---------- figure ---------- */
const BODY_V = `attribute vec3 posM,norM;uniform float uSex,uTime,uTurb;varying vec3 vN,vP,vW;${NOISE}
void main(){vec3 p=mix(position,posM,uSex),n=normalize(mix(normal,norM,uSex));
float chest=smoothstep(.3,.0,abs(p.y-mix(1.17,1.27,uSex)))*smoothstep(.2,.05,abs(p.x));p+=n*chest*.0045*sin(uTime*1.1);
p+=n*uTurb*.011*(vn(p*17.+uTime*1.7)-.5);
vP=p;vec4 w=viewMatrix*vec4(p,1.);vW=w.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*w;}`;
const BODY_F = side => `uniform vec3 uGlow,uFocus;uniform float uNight,uBody,uFocusOn,uTime,uTurb;varying vec3 vN,vP,vW;
void main(){vec3 n=normalize(vN)*${side}.,v=normalize(-vW);float nv=clamp(dot(n,v),0.,1.),f=pow(1.-nv,2.1);
vec3 film=.5+.5*cos(6.2832*(vec3(.0,.33,.60)+nv*1.15+vP.y*.22+uTime*.015));
vec3 deep=mix(uGlow*.42,vec3(.03,.20,.18),.35);
vec3 l1=normalize(vec3(-.5,.75,.55)),l2=normalize(vec3(.85,.25,.3));
float sp=pow(clamp(dot(reflect(-l1,n),v),0.,1.),38.),s2=pow(clamp(dot(reflect(-l2,n),v),0.,1.),20.);
float dif=.5+.5*dot(n,l1);
vec3 day=mix(mix(uGlow*.78,vec3(1.),.28+.66*dif*dif),deep,clamp(f*1.05,0.,.85));day=mix(day,film,f*.26);
vec3 ngt=mix(uGlow*.30+vec3(.02,.06,.06),mix(vec3(.80,1.,.93),uGlow*1.25,.35),f*.9);ngt=mix(ngt,film,f*.22);
vec3 c=mix(day,ngt,uNight)+(sp*.42+s2*.22)*mix(1.,.7,uNight);
c=mix(c,vec3(.93,.42,.26),uTurb*(.12+.5*f));
float d=distance(vP,uFocus);float g=uFocusOn*(smoothstep(.24,.0,d)*.55+smoothstep(.06,.0,d)*.4);c=mix(c,mix(uGlow,vec3(1.),.45),g);
float a=mix(mix(.52,.38,uNight),.96,clamp(f*1.25+sp+g,0.,1.))${side < 0 ? '*.35' : ''};
gl_FragColor=vec4(c,a*uBody);}`;

const FLOW_V = `attribute vec3 posM,info;uniform float uSex,uTime,uTurb,uPx,uNight,uBody;varying float vA,vS;varying vec3 vP;${NOISE}
void main(){vec3 p=mix(position,posM,uSex);float path=floor(info.y),knot=step(.25,fract(info.y));
float j=uTurb*(vn(vec3(info.x*30.,path,uTime*2.))-.5);p+=vec3(j,vn(vec3(path,info.x*30.,uTime*2.))*uTurb-.5*uTurb,j)*.055;vP=p;
float wave=fract(info.x*info.z*.9-uTime*(.16+uTurb*.22)+path*.37);float pulse=smoothstep(.72,1.,wave);vS=knot;
vA=(.34+pulse*.66+knot*.3)*uBody;vec4 w=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*w;
gl_PointSize=uPx*(3.6+pulse*2.6+knot*6.)/-w.z*2.;}`;
const FLOW_F = `uniform vec3 uGlow;uniform float uNight,uTurb;varying float vA,vS;
void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=mix(smoothstep(1.,.35,d),smoothstep(1.,.86,d)*.55+smoothstep(.45,.3,d),vS);
vec3 c=mix(mix(vec3(.72,.47,.06),uGlow*.35,.25),vec3(1.,.90,.62),uNight);c=mix(c,vec3(.80,.16,.05),uTurb*.75*(1.-uNight*.4));gl_FragColor=vec4(c,a*vA*.9);}`;

/* ---------- lotus: petals bend along an arc in the vertex shader, their length is the score ---------- */
const PETAL_V = `attribute vec3 petal;uniform float uOpen,uChart,uTime,uScore[9],uHover,uNight;varying vec2 vUv2;varying float vI,vT,vH;varying vec3 vN,vW;
vec3 at(vec2 u,float tier,float len){float w=.235*pow(sin(3.1416*pow(u.y,.74)),.8)*mix(1.,.78,tier)*mix(.62,1.,len);
float a=mix(1.42,mix(.06+tier*.42,.10,uChart),uOpen),b=mix(-.10,mix(.72+tier*.35,.34,uChart),uOpen)+.0001;float th=a+b*u.y,L=(.17+.66*len)*mix(1.,.52,tier);
float r=(sin(th)-sin(a))/b*L,y=-(cos(th)-cos(a))/b*L;float c=u.x*u.x;
return vec3(u.x*w,y+c*w*.62*(1.-.5*uChart),r+.07);}
void main(){vec2 u=vec2(uv.x*2.-1.,uv.y);float i=petal.x,tier=petal.y;int k=int(i+.5);float len=mix(1.,uScore[k],step(tier,.5));if(petal.z>.5)len=1.;
vec3 p=at(u,tier,len),px=at(u+vec2(.02,0.),tier,len),py=at(u+vec2(0.,.02),tier,len);vec3 n=normalize(cross(py-p,px-p));
float ang=-(i+tier*.5)*.69813+3.14159;mat2 R=mat2(cos(ang),-sin(ang),sin(ang),cos(ang));p.xz=R*p.xz;n.xz=R*n.xz;
p.y+=sin(uTime*.7+i*1.7)*.006*u.y*uOpen-.012+petal.z*-.008;
vH=uHover<-.5?0.:(abs(uHover-i)<.5?1.:-1.);vUv2=u;vI=i;vT=tier+petal.z*2.;vec4 w=viewMatrix*vec4(p,1.);vW=w.xyz;vN=normalMatrix*n;gl_Position=projectionMatrix*w;}`;
const PETAL_F = `uniform vec3 uCol[9];uniform float uLotus,uChart,uNight,uOpen;varying vec2 vUv2;varying float vI,vT,vH;varying vec3 vN,vW;
void main(){int k=int(vI+.5);vec3 col=k==0?uCol[0]:k==1?uCol[1]:k==2?uCol[2]:k==3?uCol[3]:k==4?uCol[4]:k==5?uCol[5]:k==6?uCol[6]:k==7?uCol[7]:uCol[8];
vec3 n=normalize(vN),v=normalize(-vW);if(dot(n,v)<0.)n=-n;float nv=clamp(dot(n,v),0.,1.),f=pow(1.-nv,2.);
float edge=smoothstep(.80,1.,abs(vUv2.x)),vein=smoothstep(.035,.0,abs(vUv2.x))*.5+smoothstep(.10,.0,abs(fract(abs(vUv2.x)*2.2-vUv2.y*5.)-.5))*.10;
if(vT>1.5){if(uChart<.02)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.7,1.,.9),uNight),uChart*uLotus*(.16+edge*.6));return;}
float sp=pow(clamp(dot(reflect(-normalize(vec3(-.4,.8,.5)),n),v),0.,1.),24.);
vec3 c=mix(mix(col,vec3(1.),.50),col,smoothstep(.0,.9,vUv2.y));c=mix(c,vec3(1.),vein*.6+edge*.55+f*.25)+sp*.3;c=mix(c,c*.9,uNight*.5);
float a=(.62+edge*.3+f*.3)*mix(1.,.55*(1.-uChart),step(.5,vT));if(vH>.5)a=min(1.,a*1.35);if(vH<-.5)a*=.28;gl_FragColor=vec4(c,a*uLotus);}`;

function lotusGeometry() {
  const nx = 10, ny = 22, uv = [], pet = [], idx = [], pos = [];
  for (const [tier, ghost] of [[0, 1], [0, 0], [1, 0]]) for (let i = 0; i < 9; i++) {
    const o = pos.length / 3;
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { uv.push(x / nx, y / ny); pet.push(i, tier, ghost); pos.push(0, 0, 0); }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = o + y * (nx + 1) + x, b = a + nx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('petal', new BufferAttribute(new Float32Array(pet), 3));
  g.setIndex(idx); return g;
}

const floor = () => {
  const m = new Mesh(new PlaneGeometry(7, 7).rotateX(-Math.PI / 2), mat(`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position-vec3(0.,.02,0.),1.);}`, `
varying vec2 p;uniform float uTime,uNight,uLotus,uTurb;uniform vec3 uGlow;void main(){float r=length(p);float fade=smoothstep(3.2,.5,r);
float w=.5+.5*sin(r*24.-uTime*(1.2+uTurb*2.5)+uTurb*2.*sin(atan(p.y,p.x)*7.+uTime));float line=smoothstep(.93,1.,w)*fade;float sh=smoothstep(.75,.0,r)*.20;
vec3 c=mix(vec3(1.),uGlow*1.2,uNight*.6);gl_FragColor=vec4(mix(uGlow*.35,c,line/(line+sh+.001)),max(line*.55*mix(1.,.45,uNight),sh*(1.-uNight))*uLotus);}`));
  m.renderOrder = -5; return m;
};

const motes = () => {
  const n = 170, p = new Float32Array(n * 3); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * 4; p[i * 3 + 1] = r() * 2.6; p[i * 3 + 2] = (r() - .5) * 3; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3));
  const m = new Points(g, mat(`uniform float uTime,uPx;varying float a;void main(){vec3 p=position;p.y=mod(p.y+uTime*.035,2.6);p.x+=sin(uTime*.2+position.z*5.)*.08;a=sin(p.y/2.6*3.1416);vec4 w=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*w;gl_PointSize=min(uPx*9.,uPx*7./-w.z*(1.+fract(position.x*9.)));}`,
    `varying float a;uniform float uNight;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.93,.7),uNight),smoothstep(1.,.0,d)*a*.7);}`));
  m.renderOrder = 8; m.frustumCulled = false; return m;
};

/* The nine points on the body: a dot with a ring that breathes out. */
function pointsMesh(anchors) {
  const g = new BufferGeometry(), get = s => new Float32Array(IDS.flatMap(id => { const a = anchors[id][s]; return [a[0] + a[3] * .012, a[1] + a[4] * .012, a[2] + a[5] * .012]; }));
  g.setAttribute('position', new BufferAttribute(get('f'), 3)); g.setAttribute('posM', new BufferAttribute(get('m'), 3)); g.setAttribute('i', new BufferAttribute(new Float32Array(IDS.map((_, i) => i)), 1));
  const m = new Points(g, mat(`attribute vec3 posM;attribute float i;uniform float uSex,uPx,uLit[9],uBody;varying float vI,vL;void main(){vI=i;vL=uLit[int(i+.5)]*uBody;vec4 w=viewMatrix*vec4(mix(position,posM,uSex),1.);gl_Position=projectionMatrix*w;gl_PointSize=uPx*clamp(150./-w.z,34.,92.);}`,
    `varying float vI,vL;uniform float uTime;uniform vec3 uCol[9];void main(){if(vL<.02)discard;int k=int(vI+.5);vec3 col=k==0?uCol[0]:k==1?uCol[1]:k==2?uCol[2]:k==3?uCol[3]:k==4?uCol[4]:k==5?uCol[5]:k==6?uCol[6]:k==7?uCol[7]:uCol[8];
float d=length(gl_PointCoord-.5)*2.,t=fract(uTime*.42+vI*.21);float core=smoothstep(.20,.16,d),halo=smoothstep(.34,.28,d)*.95,ring=smoothstep(.05,.0,abs(d-mix(.3,.95,t)))*(1.-t);
vec3 c=mix(vec3(1.),col,core);gl_FragColor=vec4(c,max(max(core,halo),ring*.9)*vL);}`, { depthTest: false }));
  m.renderOrder = 9; m.frustumCulled = false; return m;
}

/* ---------- stage ---------- */
async function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.autoClear = true;
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, .05, 30);
  scene.add(backdrop(), floor(), motes());
  const petals = new Mesh(lotusGeometry(), mat(PETAL_V, PETAL_F, { side: DoubleSide })); petals.frustumCulled = false; petals.renderOrder = 5; scene.add(petals);

  const goal = { yaw: 0, pitch: 4, dist: 4.6, look: new Vector3(0, .82, 0), off: [0, 0], sex: 0, night: 0, turb: 0, glow: hex(DEFAULT_GLOW), body: 1, open: 1, lotus: 1, chart: 0, focus: null, scores: null, lit: null, hover: -1, active: true };
  const live = { yaw: -50, pitch: 10, dist: 7, look: new Vector3(0, .9, 0), off: [0, 0] };
  let INFO = null, drag = 0, px = 0, py = 0, spx = 0, spy = 0, snap = true, last = 0, slow = 0, dpr = Math.min(devicePixelRatio || 1, 2), W = 1, H = 1, dirty = true;

  const [info, buf] = await Promise.all([fetch('assets/3d/body.json').then(r => r.json()), fetch('assets/3d/body.bin').then(r => { if (!r.ok) throw Error('body'); return r.arrayBuffer(); })]);
  INFO = info; let o = 0;
  const vec = n => { const q = new Int16Array(buf, o, n * 3), f = new Float32Array(n * 3); o += n * 6; for (let i = 0; i < f.length; i++) f[i] = q[i] * info.scale; return f; };
  const pf = vec(info.verts), pm = vec(info.verts), ff = vec(info.flow), fm = vec(info.flow); o = Math.ceil(o / 4) * 4;
  const meta = new Float32Array(buf, o, info.flow * 3); o += info.flow * 12; const index = new Uint16Array(buf, o, info.tris * 3);
  const norm = p => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setIndex(new BufferAttribute(index, 1)); g.computeVertexNormals(); return g; };
  const g = norm(pf); g.setAttribute('posM', new BufferAttribute(pm, 3)); g.setAttribute('norM', norm(pm).getAttribute('normal'));
  [mat(BODY_V, BODY_F(-1), { side: BackSide }), mat(BODY_V, 'void main(){gl_FragColor=vec4(1.);}', { side: FrontSide, colorWrite: false, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 40 }), mat(BODY_V, BODY_F(1), { side: FrontSide })]
    .forEach((m, i) => { const b = new Mesh(g, m); b.renderOrder = i; b.frustumCulled = false; b.name = 'body' + i; scene.add(b); });
  const fg = new BufferGeometry(); fg.setAttribute('position', new BufferAttribute(ff, 3)); fg.setAttribute('posM', new BufferAttribute(fm, 3)); fg.setAttribute('info', new BufferAttribute(meta, 3));
  const flow = new Points(fg, mat(FLOW_V, FLOW_F)); flow.renderOrder = 4; flow.frustumCulled = false; scene.add(flow, pointsMesh(info.anchors));

  const anchor = (id, out = new Vector3()) => { const a = info.anchors[id], s = U.uSex.value; return out.set(...[0, 1, 2].map(i => a.f[i] + (a.m[i] - a.f[i]) * s)); };
  const size = () => { W = innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; U.uAspect.value = W / H; U.uPx.value = dpr * Math.min(1, H / 700 + .15); dirty = true; };
  addEventListener('resize', size); size();

  addEventListener('pointermove', e => { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; if (held) { drag += (e.clientX - held) * .35; held = e.clientX; } }, { passive: true });
  let held = 0;
  addEventListener('pointerdown', e => { if (e.target.closest('[data-grab]') && !e.target.closest('a,button,input,select,label')) held = e.clientX; });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { held = 0; });

  const v = new Vector3(), dir = new Vector3(), listeners = [];
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = Math.min(.25, (now - last) / 1000); last = now;
    if (!goal.active || document.hidden) return;
    if (calm.matches && !dirty) return;
    const dt = Math.min(raw, .05), still = calm.matches || snap; dirty = false;
    if (!calm.matches) U.uTime.value += dt;
    // Drop resolution if the device cannot keep up.
    slow = slow * .96 + (raw > .03 ? .04 : 0); if (slow > .7 && dpr > 1 && now > 4000) { dpr = Math.max(1, dpr * .75); slow = 0; size(); }
    const k = r => still ? 1 : 1 - Math.exp(-dt * r), E = (x, y, r = 3) => x + (y - x) * k(r);
    if (!held) drag *= still ? 0 : Math.exp(-dt * .9);
    U.uSex.value = E(U.uSex.value, goal.sex, 4); U.uNight.value = E(U.uNight.value, goal.night, 2.6); U.uTurb.value = E(U.uTurb.value, goal.turb, 3); U.uBody.value = E(U.uBody.value, goal.body, 3.5);
    U.uOpen.value = E(U.uOpen.value, goal.open, 1.8); U.uLotus.value = E(U.uLotus.value, goal.focus === 'environmental' ? .17 : goal.focus === 'physical' ? .22 : goal.lotus, 3); U.uChart.value = E(U.uChart.value, goal.chart, 3); U.uGlow.value.lerp(goal.glow, k(2.6)); U.uHover.value = goal.hover;
    IDS.forEach((id, i) => { U.uScore.value[i] = E(U.uScore.value[i], goal.scores ? (goal.scores[id] ?? 0) / 100 : 1, 2.6); U.uLit.value[i] = E(U.uLit.value[i], goal.lit ? +goal.lit.includes(id) : 1, 5); });
    let look = goal.look, yaw = goal.yaw, pitch = goal.pitch, dist = goal.dist;
    U.uFocusOn.value = E(U.uFocusOn.value, goal.focus ? 1 : 0, 4);
    if (goal.focus) { anchor(goal.focus, v); U.uFocus.value.lerp(v, k(5)); look = v; [yaw, pitch, dist] = VIEW[goal.focus]; dist *= goal.zoom || 1; }
    // Narrow screens need more distance to keep the figure in frame.
    if (W / H < .8 && !goal.focus) dist *= goal.chart ? 1.12 : 1.25;
    live.yaw = E(live.yaw, yaw, 2.3); live.pitch = E(live.pitch, pitch, 2.3); live.dist = E(live.dist, dist, 2.3); live.look.lerp(look, k(2.6)); live.off = live.off.map((x, i) => E(x, goal.off[i], 3));
    spx = E(spx, px, 2); spy = E(spy, py, 2);
    const ya = MathUtils.degToRad(live.yaw - drag + spx * 5), pi = MathUtils.degToRad(live.pitch + spy * 2);
    dir.set(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi));
    camera.position.copy(live.look).addScaledVector(dir, live.dist); camera.lookAt(live.look);
    camera.setViewOffset(W, H, -live.off[0] * W / 2, live.off[1] * H / 2, W, H); camera.updateMatrixWorld();
    U.uCenter.value = [live.off[0], live.off[1]];
    const showBody = U.uBody.value > .02; scene.children.forEach(c => { if (c.name.startsWith('body')) c.visible = showBody; }); flow.visible = showBody;
    renderer.render(scene, camera); snap = false;
    if (Math.abs(goal.body - U.uBody.value) > .01) dirty = true;
    listeners.forEach(f => f());
  }

  window.Stage = {
    set(o) { const { glow, ...rest } = o; Object.assign(goal, rest); if (rest.focus) goal.focus = BORROW[rest.focus] || rest.focus; if (glow !== undefined) goal.glow = hex(glow || DEFAULT_GLOW); if (rest.look) goal.look = new Vector3(...rest.look); dirty = true; },
    /* Screen position of a body point; front is false when it faces away from the camera. */
    place(id) { const a = info.anchors[id].f; anchor(id, v); dir.copy(camera.position).sub(v).normalize(); const front = dir.x * a[3] + dir.y * a[4] + dir.z * a[5] > -.25; v.project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, front }; },
    /* Screen position of a full-length petal tip in chart view. */
    tip(i) { const a = i * .69813; v.set(Math.sin(a) * 1.0, .3, -Math.cos(a) * 1.0).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; },
    onFrame: f => listeners.push(f), snap() { snap = true; dirty = true; }, get sex() { return goal.sex; },
  };
  renderer.compile(scene, camera); requestAnimationFrame(t => { last = t; snap = false; frame(t); });
}

start().then(() => dispatchEvent(new Event('stage'))).catch(e => { console.warn('3D stage unavailable, using the still version.', e); document.documentElement.classList.add('no3d'); dispatchEvent(new Event('stage')); });
