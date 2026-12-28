// The 3D garden: sky, grass, flowers, bouquet, the 2026 that becomes 2027, and the lettering over it all.
import * as THREE from '../vendor/three.js';
import { Bed, LIGHT } from './plants.js';
import { createWrap } from './wrap.js';

const { gsap } = window, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
let seed = 20270101; const rnd = (a = 0, b = 1) => { seed = (seed * 1664525 + 1013904223) >>> 0; return a + (b - a) * seed / 4294967296; };
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const hill = (x, z) => .16 * Math.sin(x * .5 + 1.3) * Math.cos(z * .4) + .05 * Math.sin(x * 1.7 + z) + Math.max(0, -6 - z) * .045;
const HILL = 'float hill(vec2 p){ return .16*sin(p.x*.5+1.3)*cos(p.y*.4) + .05*sin(p.x*1.7+p.y) + max(0., -6.-p.y)*.045; }';
const GLOW = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthWrite: false };

const PINKS = [[.96, .4, .66], [1, .72, .84], [.84, .18, .5]], WHITE = [[1, 1, .98]], REDS = [[.94, .2, .14], [1, .42, .24]], TULIPS = [[1, .54, .46], [.78, .36, .74], [1, .8, .5]], ORANGE = [[1, .55, .05], [1, .72, .08]], BLUES = [[.34, .46, 1]], LILIES = [[1, .97, .95], [1, .62, .78], [1, .97, .95], [1, .6, .3]], SAGE = [[.6, .78, .66], [.5, .7, .6]], PURPLE = [[.64, .5, .96], [.52, .4, .88]], YELLOW = [[1, .74, .06], [1, .68, .04]];
//  flower, colours, centre x, centre z, spread x, spread z, how many, height, size
const DRIFTS = [
  ['cosmos', PINKS, -3.2, 3.1, .9, 1.1, 18, [.9, 1.5], [.17, .23]], ['cosmos', PINKS, 4, .5, 1.3, 1.3, 24, [.9, 1.5], [.17, .23]], ['cosmos', PINKS, -7.4, -7.4, 2.4, 2, 28, [1, 1.6], [.21, .27]], ['cosmos', PINKS, 9, -10.5, 3, 2, 26, [1, 1.6], [.23, .29]], ['cosmos', PINKS, .9, -9.2, 1.7, 1.2, 20, [1, 1.5], [.22, .28]],
  ['daisy', WHITE, 2.7, 3.5, .9, .9, 22, [.4, .75], [.13, .17]], ['daisy', WHITE, -1.5, 4.3, 1, .5, 14, [.28, .5], [.11, .14]], ['daisy', WHITE, -4.6, -1.6, 1.6, 1.3, 34, [.45, .85], [.15, .19]], ['daisy', WHITE, 1.1, -4.4, 2.3, 1.2, 40, [.5, .85], [.16, .21]], ['daisy', WHITE, .3, 1.6, 1.6, 1, 16, [.25, .42], [.1, .13]], ['daisy', WHITE, 11, -14.5, 3.4, 1.5, 24, [.7, 1], [.24, .3]],
  ['poppy', REDS, -4.6, 1.5, 1, 1.1, 18, [.7, 1.15], [.19, .24]], ['poppy', REDS, 6.4, -4.3, 1.8, 1.6, 28, [.8, 1.2], [.21, .26]], ['poppy', REDS, -2.6, -9, 2.2, 1.4, 28, [.8, 1.2], [.23, .28]], ['poppy', REDS, -13, -12.5, 2.4, 1.6, 16, [.9, 1.3], [.26, .32]],
  ['tulip', TULIPS, 1.5, 4.6, .8, .35, 9, [.45, .62], [.13, .16]], ['tulip', TULIPS, -2.7, -4, 1.4, 1, 28, [.7, .98], [.18, .22]], ['tulip', TULIPS, 5.4, -1.8, 1, .9, 18, [.65, .92], [.17, .21]], ['tulip', TULIPS, 5.6, -14, 2.4, 1.2, 24, [.9, 1.2], [.26, .3]],
  ['marigold', ORANGE, 3.6, 2, .8, .8, 16, [.5, .88], [.17, .22]], ['marigold', ORANGE, -6.4, -3.6, 1.4, 1.2, 24, [.6, .98], [.19, .24]], ['marigold', ORANGE, 4.4, -7.8, 2, 1.4, 26, [.7, 1.05], [.22, .28]], ['marigold', ORANGE, -5.6, -13, 2.6, 1.3, 26, [.8, 1.2], [.26, .32]],
  ['cornflower', BLUES, -2.5, 1.2, .8, .9, 16, [.55, .98], [.15, .19]], ['cornflower', BLUES, 2.9, -2.4, 1.2, 1, 26, [.6, 1], [.17, .21]], ['cornflower', BLUES, -10.4, -10.4, 2.6, 1.6, 24, [.8, 1.2], [.23, .28]], ['cornflower', BLUES, .4, -13.6, 2.4, 1.2, 22, [.9, 1.2], [.25, .3]],
  ['lavender', PURPLE, -2.1, 4.9, .55, .4, 10, [.5, .8], [.09, .105]], ['lavender', PURPLE, 5.3, 1.4, .9, 1.3, 26, [.7, 1.15], [.11, .135]], ['lavender', PURPLE, -5.7, .2, .8, 1.4, 26, [.7, 1.15], [.11, .135]], ['lavender', PURPLE, 0, -17.5, 9, 1.5, 80, [1.1, 1.6], [.17, .21]],
  ['lily', LILIES, -1.9, 2.5, .8, .7, 9, [.7, 1], [.2, .24]], ['lily', LILIES, 2.2, 1.1, .8, .7, 10, [.75, 1.1], [.21, .25]], ['lily', LILIES, -3.7, -2.8, 1.2, .9, 14, [.9, 1.3], [.24, .29]], ['lily', LILIES, 3.7, -4.6, 1.5, 1, 16, [.95, 1.35], [.26, .31]], ['lily', LILIES, -.6, -6.6, 1.8, 1, 14, [1, 1.4], [.28, .33]], ['lily', LILIES, 8, -8, 2, 1.4, 14, [1.1, 1.5], [.3, .36]], ['lily', LILIES, -9.6, -6, 1.6, 1.4, 12, [1, 1.4], [.29, .34]],
];
const SUNNY = [[-3.6, -.8, 1.75, .36], [4.7, -.9, 1.9, .38], [-5.6, -5.2, 2.1, .44], [-1.9, -6.4, 2.2, .46], [2.4, -7, 2.3, .46], [7.6, -7.2, 2.2, .48], [-8.8, -8.8, 2.4, .5], [-4.4, -11, 2.4, .54], [.2, -11.6, 2.5, .54], [5.2, -12.4, 2.5, .56], [10.6, -13, 2.5, .6], [-11.4, -14, 2.6, .62], [-7, -16.5, 2.7, .64], [-1.6, -17, 2.8, .66], [3.4, -18, 2.8, .68], [8.8, -19, 2.8, .7]];
// where each picked flower sits in the bouquet: x, y above the ribbon, z, size
const SLOTS = [[0, 1, .6, .34], [-.48, .93, .5, .29], [.49, .95, .5, .29], [-.31, 1.36, .28, .3], [.32, 1.39, .26, .3], [-.77, 1.25, .16, .27], [.78, 1.27, .15, .27], [0, 1.64, .02, .28], [-.52, 1.6, -.04, .27], [.54, 1.62, -.04, .27]];
const EXTRAS = [['lavender', PURPLE, -.3, 1.62, -.16, .115], ['lavender', PURPLE, .32, 1.64, -.16, .115], ['lavender', PURPLE, -.62, 1.5, -.14, .11], ['lavender', PURPLE, .64, 1.52, -.14, .11],
  ['lily', [LILIES[1]], -.84, .88, .47, .23], ['lily', [LILIES[0]], .85, .9, .47, .23], ['lily', [LILIES[0]], -.84, 1.53, .02, .24], ['lily', [LILIES[1]], .85, 1.55, .02, .24], ['lily', [LILIES[0]], 0, 1.66, .06, .24],
  ['daisy', WHITE, -.24, .72, .68, .14], ['daisy', WHITE, .25, .71, .68, .14], ['daisy', WHITE, 0, 1.33, .42, .13], ['daisy', WHITE, -.55, 1.5, .1, .13], ['daisy', WHITE, .56, 1.52, .1, .13],
  ['cosmos', PINKS, -.94, 1.08, .2, .16], ['cosmos', PINKS, .95, 1.1, .2, .16], ['cornflower', BLUES, -.5, 1.18, .42, .12], ['cornflower', BLUES, .5, 1.2, .42, .12], ['cornflower', BLUES, 0, .68, .74, .11], ['poppy', REDS, -.33, 1.7, 0, .16], ['poppy', REDS, .35, 1.72, 0, .16],
  ['sprig', SAGE, -.94, 1.18, -.12, .13], ['sprig', SAGE, .95, 1.2, -.12, .13], ['sprig', SAGE, -.72, 1.42, -.2, .13], ['sprig', SAGE, .74, 1.44, -.2, .13], ['sprig', SAGE, -.16, 1.62, -.24, .13], ['sprig', SAGE, .18, 1.62, -.24, .13], ['sprig', SAGE, -.9, .82, .3, .11], ['sprig', SAGE, .92, .84, .3, .11]];
export const NEED = 7; const MOST = SLOTS.length;

/* ---- numbers, as pen strokes ---- */
const PEN = {
  2: [[.04, .74, .06, .92, .18, 1, .32, 1], [.32, 1, .5, 1, .61, .88, .61, .72], [.61, .72, .61, .48, .22, .3, .02, 0], [.02, 0, .22, .03, .44, -.02, .66, .02]],
  0: [[.32, 1, .1, 1, .01, .78, .01, .5], [.01, .5, .01, .22, .1, 0, .32, 0], [.32, 0, .54, 0, .63, .22, .63, .5], [.63, .5, .63, .78, .54, 1, .32, 1]],
  6: [[.56, .96, .34, 1.02, .02, .84, .02, .34], [.02, .34, .02, .1, .16, 0, .32, 0], [.32, 0, .5, 0, .62, .13, .62, .3], [.62, .3, .62, .47, .5, .59, .33, .59], [.33, .59, .19, .59, .07, .5, .04, .36]],
  7: [[.02, .99, .22, .98, .44, 1.0, .64, 1], [.64, 1, .46, .72, .28, .4, .22, 0]],
};
function stroke(d, M = 140) {
  const fine = []; for (const b of PEN[d]) for (let i = 0; i < 80; i++) { const t = i / 80, k = 1 - t; fine.push([0, 1].map(a => b[a] * k * k * k + 3 * b[a + 2] * k * k * t + 3 * b[a + 4] * k * t * t + b[a + 6] * t * t * t)); }
  const L = [0]; for (let i = 1; i < fine.length; i++) L.push(L[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const pts = []; for (let m = 0, i = 0; m < M; m++) { const want = L.at(-1) * m / (M - 1); while (i < L.length - 2 && L[i + 1] < want) i++; const f = clamp((want - L[i]) / (L[i + 1] - L[i] || 1)); pts.push([lerp(fine[i][0], fine[i + 1][0], f), lerp(fine[i][1], fine[i + 1][1], f)]); }
  const ang = []; for (let i = 0; i < M - 1; i++) { let a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); if (i) while (a - ang[i - 1] > Math.PI) a -= Math.PI * 2; if (i) while (a - ang[i - 1] < -Math.PI) a += Math.PI * 2; ang.push(a); }
  return { pts, ang, len: L.at(-1), mid: [0, 1].map(a => pts.reduce((s, p) => s + p[a], 0) / M) };
}

export function createGarden(canvas, words, calm) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 200);
  const shot = { x: 0, y: 1.75, z: 10.6, lx: 0, ly: 1.5, lz: 0, shift: 0 }, u = { uTime: { value: 0 }, uSunOn: { value: 0 }, uDawn: { value: 0 }, uWind: { value: calm ? .25 : 1 }, uRay: { value: V(0, 0, -1) } };

  /* sky, stars, sunrise and the mountains */
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(220, 110), new THREE.ShaderMaterial({
    depthWrite: false, uniforms: { ...u, uRise: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix*vec4(position,1.); p = w.xy; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float uTime, uDawn, uRise; varying vec2 p;
      float h(float n){ return fract(sin(n)*43758.5453); } float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
      float ridge(float x,float s){ float a=0.,k=.5; for(int i=0;i<6;i++){ a+=k*(1.-abs(2.*n1(x+s)-1.)); x*=2.07; k*=.48; } return a; }
      float h2(vec2 v){ return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 v){ vec2 i=floor(v), f=fract(v); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x), mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x), f.y); }
      void main(){
        float y = p.y - 2.; vec2 s = vec2(-9., mix(-3., 11.5, uRise)); float sd = distance(p, s);
        vec3 night = mix(vec3(.09,.24,.32), vec3(.02,.06,.13), smoothstep(0., 24., y));
        vec3 day = mix(vec3(1.,.86,.66), vec3(.99,.68,.62), smoothstep(2., 9., y)); day = mix(day, vec3(.62,.68,.86), smoothstep(8., 17., y)); day = mix(day, vec3(.33,.55,.8), smoothstep(15., 30., y));
        vec2 g = p*1.5, c = floor(g); float r = h2(c); night += step(.955, r) * smoothstep(.16, .0, length(fract(g)-.5)) * (.45+.4*sin(uTime*1.4+r*400.)) * vec3(.85,.93,1.);
        day += vec3(1.,.8,.5) * exp(-sd*.16)*.55;
        vec3 col = mix(night, day, uDawn); col = mix(col, vec3(1.,.97,.84), smoothstep(2.35, 2.1, sd)*uDawn);
        float a = 4.2 + 8.2*ridge(p.x*.043, 3.7), b = 2.4 + 5.*ridge(p.x*.07, 19.), d = 1. + 3.2*ridge(p.x*.11, 41.);
        vec2 m = vec2(p.x*.42 + y*.5, y*.62 - p.x*.12); float rock = n2(m*1.3)*.5 + n2(m*2.9)*.3 + n2(m*6.1)*.2, e = .35, tilt = (ridge((p.x+e)*.043, 3.7) - ridge((p.x-e)*.043, 3.7))*8.2/(2.*e);
        float snow = smoothstep(.42, .58, rock*.55 + (y - a*.55)/a*.95), lit = clamp(.5 - tilt*.55 + (rock-.5)*1.1, 0., 1.);
        vec3 far = mix(mix(vec3(.06,.14,.21), mix(vec3(.13,.24,.33), vec3(.24,.38,.48), lit), snow), mix(mix(vec3(.48,.46,.66), vec3(.66,.57,.7), lit), mix(vec3(.76,.7,.88), vec3(1.,.86,.8), lit), snow), uDawn);
        col = mix(col, far, smoothstep(.06,-.06, y-a));
        col = mix(col, mix(vec3(.05,.125,.18), vec3(.6,.55,.7), uDawn), smoothstep(.06,-.06, y-b));
        col = mix(col, mix(vec3(.036,.1,.13), vec3(.44,.56,.54), uDawn), smoothstep(.06,-.06, y-d));
        gl_FragColor = vec4(col, 0.);
      }` }));
  sky.position.set(0, 24, -70); sky.renderOrder = -2; sky.frustumCulled = false; scene.add(sky);

  /* ground and grass */
  const groundG = new THREE.PlaneGeometry(90, 76, 60, 60); groundG.rotateX(-Math.PI / 2); groundG.translate(0, 0, -28);
  scene.add(new THREE.Mesh(groundG, new THREE.ShaderMaterial({ uniforms: u, vertexShader: `${HILL} varying vec3 p; void main(){ p = position; p.y = hill(p.xz); gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `${LIGHT} varying vec3 p; void main(){ float k = .5+.5*sin(p.x*3.1+sin(p.z*2.3)*2.); gl_FragColor = vec4(shade(mix(mix(vec3(.07,.2,.12), vec3(.16,.33,.15), k*.6), mix(vec3(.4,.33,.68), vec3(.56,.46,.84), k), smoothstep(-12., -19., p.z)*.85), vec3(0.,1.,0.), p, 0.)*.9, .3*smoothstep(-22., -10., p.z)); }` })));
  const blade = new THREE.InstancedBufferGeometry(), BL = 17000, bp = [], bi = []; [[-1, 0], [1, 0], [-.8, .4], [.8, .4], [-.5, .75], [.5, .75], [0, 1]].forEach(([x, y]) => bp.push(x, y, 0)); bi.push(0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6);
  blade.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bp), 3)); blade.setIndex(bi);
  const ga = new Float32Array(BL * 4); for (let i = 0; i < BL; i++) { const z = 6.2 - 27 * Math.pow(rnd(), 1.7), x = rnd(-1, 1) * (.64 * (10.4 - z) + .6); ga.set([x, z, rnd(.16, .42) * (1 + Math.max(0, -z) * .035) * (Math.abs(x) < 2 && z > 0 ? .72 : 1), rnd()], i * 4); }
  blade.setAttribute('iB', new THREE.InstancedBufferAttribute(ga, 4)); blade.instanceCount = BL;
  const grass = new THREE.Mesh(blade, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: `${LIGHT}${HILL} attribute vec4 iB; varying vec3 vP, vN; varying float vT, vS;
      void main(){ float a = iB.w*6.283, y = position.y, tall = iB.z; vec3 r = vec3(iB.x, hill(iB.xy) - .02, iB.y), lean = vec3(cos(a),0.,sin(a))*.28*tall + wind(r)*.05;
        vec3 w = r + vec3(position.x*(.011 + .0016*max(0.,6.-iB.y)), y*tall, 0.) + lean*y*y; vP = w; vN = normalize(vec3(cos(a)*.5, .55, .6)); vT = y; vS = iB.w; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `${LIGHT} varying vec3 vP, vN; varying float vT, vS; void main(){ vec3 c = mix(vec3(.04,.15,.09), mix(vec3(.22,.46,.2), vec3(.42,.58,.22), vS), vT); gl_FragColor = vec4(shade(c, vN, vP, .6), .55); }` }));
  grass.frustumCulled = false; scene.add(grass);

  /* flowers */
  const beds = {}; for (const [n, m] of [['sunflower', 16 + MOST], ['cosmos', 120], ['daisy', 160], ['poppy', 94], ['tulip', 80], ['marigold', 94], ['cornflower', 94], ['lavender', 152], ['lily', 98], ['sprig', 10]]) { beds[n] = new Bed(n, u, m); scene.add(beds[n].mesh); }
  const all = [], picked = [], pick = a => a[Math.floor(rnd() * a.length)];
  function grow(type, colours, x, z, tall, size, extra = {}) {
    const y = hill(x, z) - .03, face = V(gauss() * .5, .55 + rnd() * .5, .75), p = { type, root: V(x, y, z), head: V(x + gauss() * .12 * tall, y + tall, z + gauss() * .08), ctl: V(), dir: face.clone(), face, vel: V(), size, seed: rnd(), open: .3, warm: 0, leaves: 1, col: pick(colours), up: 1, spin: rnd(.75, 1.25), ...extra };
    p.tall = tall; if (type === 'lavender' || type === 'sprig') p.face.set(gauss() * .15, 1, .12); if (type === 'tulip') p.face.set(gauss() * .3, 1, .3); if (type === 'poppy') p.face.set(gauss() * .5, .8, .6);
    p.home = { root: p.root.clone(), head: p.head.clone(), size }; if (!beds[type].add(p)) return null; all.push(p); return p;
  }
  for (const [t, c, x, z, sx, sz, n, h, s] of DRIFTS) for (let i = 0; i < n; i++) grow(t, c, x + gauss() * sx * 1.5, Math.min(5.6, z + gauss() * sz * 1.5), rnd(...h), rnd(...s));
  for (const [x, z, h, s] of SUNNY) grow('sunflower', YELLOW, x, z, h, s);
  EXTRAS.forEach(([t, c, bx, by, bz, s], i) => { const a = i / EXTRAS.length * Math.PI * 2; grow(t, c, Math.cos(a) * rnd(2, 2.9), 1.6 + Math.sin(a) * rnd(1.1, 1.7), t === 'daisy' ? rnd(.4, .6) : rnd(.7, 1), s, { slot: [bx, by, bz, s] }); });

  /* wrapping paper, stems and ribbon */
  const tie = V(0, 1.62, 3.2), wrap = createWrap(u, tie); wrap.all.forEach(m => scene.add(m));

  /* petals: the year, and the ones that blow past */
  const PER = 860, ND = PER * 4, LOOSE = 260, NP = ND + LOOSE, petG = new THREE.InstancedBufferGeometry(), qp = [], qi = [];
  for (let j = 0; j <= 4; j++) for (let i = 0; i <= 2; i++) { const v = j / 4, a = i - 1, w = Math.pow(Math.sin(Math.PI * (v * .92 + .05)), .7) * .34; qp.push(a * w, v - .5, a * a * .14 + (v - .5) ** 2 * .5); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i, b = a + 3; qi.push(a, a + 1, b, a + 1, b + 1, b); }
  petG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(qp), 3)); petG.setIndex(qi);
  const iP = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4), iQ = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4); iP.setUsage(THREE.DynamicDrawUsage); petG.setAttribute('iP', iP); petG.setAttribute('iQ', iQ); petG.instanceCount = NP;
  const petals = new THREE.Mesh(petG, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...u, uHeat: { value: 0 } }, vertexShader: `${LIGHT} attribute vec4 iP, iQ; varying vec3 vP, vN, vC; varying float vV, vK;
      void main(){ float a = iQ.x*6.283 + sin(uTime*(.5+iQ.y) + iQ.x*20.)*.35*uWind, b = (iQ.y-.5)*1.9 + sin(uTime*(.7+iQ.x) + iQ.y*30.)*.4*uWind; float ca=cos(a), sa=sin(a), cb=cos(b), sb=sin(b);
        vec3 q = position, n = normalize(vec3(-position.x*.8, -position.y, 1.)); q.yz = mat2(cb,sb,-sb,cb)*q.yz; n.yz = mat2(cb,sb,-sb,cb)*n.yz; q.xy = mat2(ca,sa,-sa,ca)*q.xy; n.xy = mat2(ca,sa,-sa,ca)*n.xy;
        vP = iP.xyz + q*iP.w; vN = n; vV = position.y + .5; vK = iQ.w; vC = iQ.z < .82 ? mix(vec3(1.,.66,.03), vec3(1.,.82,.16), iQ.y) : iQ.z < .93 ? vec3(1.,.5,.1) : vec3(1.,.95,.8); gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `${LIGHT} uniform float uHeat; varying vec3 vP, vN, vC; varying float vV, vK; void main(){ vec3 n = normalize(vN); if (n.z < 0.) n = -n; vec3 c = mix(vC*vec3(.86,.6,.4), vC, smoothstep(0.,.6,vV)); vec3 s = shade(c, n, vP, .5); s += c*(.17*(1.-uDawn) + .55*uHeat*vK*(1.-uDawn)); gl_FragColor = vec4(s, 1.); }` }));
  petals.frustumCulled = false; petals.visible = false; scene.add(petals);
  const DG = ['2', '0', '2', '6'].map(d => stroke(d)), seven = stroke('7'), YH = 1.62, dx = [-3.6, -2.34, 1.24, 2.56].map(x => x), DY = 2.42, DZ = 1.4;
  const bits = Array.from({ length: NP }, (_, i) => {
    const d = Math.floor(i / PER), s = rnd(), wide = .058 * (.75 + .5 * Math.sin(s * Math.PI)); iQ.setXYZW(i, rnd(), rnd(), rnd(), d === 3 ? 1 : 0);
    return { d, s, off: gauss() * wide * 1.5, dep: gauss() * .09, size: rnd(.075, .135), wait: rnd(0, .9) + s * .5, from: V(rnd(-7, 7), rnd(-.2, .7), rnd(-3, 3.4)), sw: rnd(0, 6.28), p: V(), v: V(rnd(.5, 1.7), rnd(.1, .7), rnd(-.3, .5)), loose: i >= ND };
  });
  const Y = { in: 0, out: 0, turn: 0, heat: 0, loose: 0 }, curve = new Float32Array(140 * 4), six = DG[3];
  const six7 = k => { // uncurl: blend the pen's direction, not its position, so the 6 opens like a ribbon
    const L = lerp(six.len, seven.len, k) / 139 * (1 - .3 * Math.sin(Math.PI * k)); let x = 0, y = 0, mx = 0, my = 0; const lift = Math.PI * 2;
    for (let i = 0; i < 140; i++) { const a = lerp(six.ang[Math.min(i, 138)], seven.ang[Math.min(i, 138)] + lift, k); curve[i * 4] = x; curve[i * 4 + 1] = y; curve[i * 4 + 2] = -Math.sin(a); curve[i * 4 + 3] = Math.cos(a); mx += x / 140; my += y / 140; x += Math.cos(a) * L; y += Math.sin(a) * L; }
    const cx = lerp(six.mid[0], seven.mid[0], k) - mx, cy = lerp(six.mid[1], seven.mid[1], k) - my; for (let i = 0; i < 140; i++) { curve[i * 4] += cx; curve[i * 4 + 1] += cy; }
  };
  function year(t, dt, wide) {
    six7(Y.turn); const A = iP.array;
    for (let i = 0; i < NP; i++) {
      const b = bits[i]; let x, y, z, size = b.size;
      if (b.loose) { const life = (t * .045 * (1 + b.s) + b.sw) % 1; x = -9 + 18 * life; y = 4.6 - 4.4 * life + Math.sin(t * .8 + b.sw) * .35 + b.dep * 14; z = -3 + b.off * 22; size *= Y.loose * 1.1; }
      else {
        const e = smooth((Y.in * 2.4 - b.wait) / 1.0), dg = DG[b.d], f = b.s * 138, m = Math.floor(f), q = f - m; let px, py, nx, ny;
        if (b.d === 3) { const a = m * 4; px = lerp(curve[a], curve[a + 4], q); py = lerp(curve[a + 1], curve[a + 5], q); nx = curve[a + 2]; ny = curve[a + 3]; }
        else { px = lerp(dg.pts[m][0], dg.pts[m + 1][0], q); py = lerp(dg.pts[m][1], dg.pts[m + 1][1], q); nx = -Math.sin(dg.ang[m]); ny = Math.cos(dg.ang[m]); }
        const mid = b.d === 3 ? Math.sin(Math.PI * Y.turn) : 0, puff = 1 + mid * 1.6, br = calm ? 0 : Math.sin(t * 1.4 + b.sw) * .008;
        const tx = (dx[b.d] + (px + nx * b.off * puff) * YH) * wide, ty = DY + (py + ny * b.off * puff) * YH + br + mid * Math.sin(b.sw + t * 3) * .05, tz = DZ + b.dep * (1 + mid * 5);
        const c = Math.sin(Math.PI * e) * 1.1, a = b.sw + e * 5; x = lerp(b.from.x, tx, e) + Math.cos(a) * c; y = lerp(b.from.y, ty, e) + Math.sin(a) * c * .6 + c * .3; z = lerp(b.from.z, tz, e);
        const o = Math.max(0, Y.out * 1.8 - b.wait * .5); if (o > 0) { x += b.v.x * o * o * 5; y += b.v.y * o * o * 3 + Math.sin(o * 5 + b.sw) * .25 * o; z += b.v.z * o * 3; size *= clamp(1.6 - o); }
        size *= smooth(e * 6);
      }
      const k = i * 4; A[k] = x; A[k + 1] = y; A[k + 2] = z; A[k + 3] = size;
    }
    iP.needsUpdate = true;
  }

  /* the sun she holds */
  const orb = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { ...u, uAt: { value: V() }, uSize: { value: 2.6 } }, vertexShader: 'uniform vec3 uAt; uniform float uSize; varying vec2 q; void main(){ q = position.xy*2.; vec4 v = viewMatrix*vec4(uAt,1.); v.xy += position.xy*uSize; gl_Position = projectionMatrix*v; }',
    fragmentShader: 'uniform float uSunOn, uDawn, uTime; varying vec2 q; void main(){ float d = length(q), a = atan(q.y,q.x); float core = smoothstep(.085,.07,d), ray = .5+.5*sin(a*12.+uTime*.6); vec3 c = vec3(1.,.93,.7)*core*1.1 + vec3(1.,.66,.2)*(exp(-d*7.5)*.75 + exp(-d*18.)*ray*.5) + vec3(1.,.5,.15)*pow(max(0.,1.-d),3.)*.16; gl_FragColor = vec4(c*uSunOn*(1.-uDawn), 0.); }' }));
  orb.frustumCulled = false; orb.renderOrder = 5; scene.add(orb);

  /* lettering and glow, applied to the finished picture */
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), post = new THREE.Scene(); quad.frustumCulled = false; post.add(quad);
  const full = 'varying vec2 uv_; void main(){ uv_ = uv; gl_Position = vec4(position.xy, 0., 1.); }', opt = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 2, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), b1 = new THREE.WebGLRenderTarget(4, 4, opt), b2 = new THREE.WebGLRenderTarget(4, 4, opt);
  const blur = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, cut: { value: 0 } }, vertexShader: full, fragmentShader: 'uniform sampler2D t; uniform vec2 d; uniform float cut; varying vec2 uv_; vec3 g(vec2 o){ vec3 c = texture2D(t, uv_+o*d).rgb; return cut > 0. ? c*smoothstep(cut, 1., max(c.r,max(c.g,c.b))) : c; } void main(){ gl_FragColor = vec4(g(vec2(0.))*.2 + (g(vec2(1.4))+g(vec2(-1.4)))*.2 + (g(vec2(3.3))+g(vec2(-3.3)))*.13 + (g(vec2(5.3))+g(vec2(-5.3)))*.07, 1.); }' });
  const ink = new THREE.ShaderMaterial({ depthTest: false, uniforms: { ...u, t: { value: rt.texture }, b: { value: b1.texture }, w: { value: null }, size: { value: new THREE.Vector2() }, cell: { value: new THREE.Vector2(6, 9) }, n: { value: words.smallest.length }, at: { value: new THREE.Vector2() }, uFade: { value: 1 } }, vertexShader: full, fragmentShader: `
      uniform sampler2D t, b, w; uniform vec2 size, cell, at; uniform float n, uDawn, uSunOn, uFade; varying vec2 uv_;
      void main(){
        vec2 px = vec2(uv_.x, 1.-uv_.y)*size, id = floor(px/cell), f = fract(px/cell), c = (id+.5)*cell/size; c.y = 1.-c.y;
        vec4 s = texture2D(t, uv_), m = texture2D(t, c); float shift = floor(fract(sin(id.y*12.9898)*43758.5453)*n);
        float a = texture2D(w, vec2((mod(id.x+shift, n)+f.x)/n, 1.-f.y)).r, near = exp(-dot(px-at, px-at)/(size.y*size.y*.035))*uSunOn;
        float on = max(m.a*mix(1.,.25,uDawn), s.a*mix(.6,1.,uDawn)); vec3 k = mix(s.rgb, m.rgb, mix(.3,.18,uDawn));
        float lo = mix(mix(.62,.4,near), mix(.76,.6,near), uDawn), hi = mix(mix(1.5,1.7,near), 1.17, uDawn);
        vec3 o = mix(s.rgb, k*mix(lo, hi, a), on) + texture2D(b, uv_).rgb*mix(.42,.16,uDawn);
        vec2 v = uv_-.5; o *= 1. - dot(v,v)*mix(.55,.12,uDawn); gl_FragColor = vec4(o*uFade, 1.);
      }` });
  let W = 1, H = 1, R = 1, best = 1.5, sceneScale = 1, slow = 0;
  function size() {
    W = innerWidth; H = innerHeight; R = Math.min(devicePixelRatio || 1, best); renderer.setPixelRatio(R); renderer.setSize(W, H, false);
    const w = Math.round(W * R), h = Math.round(H * R), k = Math.min(1, Math.sqrt(1.25e6 / (w * h))) * sceneScale; rt.setSize(Math.round(w * k), Math.round(h * k)); b1.setSize(w >> 2, h >> 2); b2.setSize(w >> 2, h >> 2);
    const cw = Math.round(6 * R), ch = Math.round(9 * R), N = words.smallest.length, c = document.createElement('canvas'); c.width = cw * N; c.height = ch; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, ch); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${ch * 1.12}px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace`;
    [...words.smallest].forEach((l, i) => g.fillText(l, (i + .5) * cw, ch * .5, cw)); const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; ink.uniforms.w.value?.dispose(); ink.uniforms.w.value = t; ink.uniforms.size.value.set(w, h); ink.uniforms.cell.value.set(cw, ch);
  }

  /* ---- each frame ---- */
  const aim = { x: 0, y: .1 }, sun = { x: 0, y: .1, lit: 1 }, tmp = V(), ray = V(); let time = 0, moved = false, bouquet = 0, sixHeld = 0, onSix = null, running = true;
  const toward = (p, ahead, out) => { const k = cam.position.z - p.z - ahead; return out.set(cam.position.x + ray.x * k, cam.position.y + ray.y * k, p.z + ahead); };
  function step(dt) {
    time += dt; u.uTime.value = time;
    if (!moved) { aim.x = Math.sin(time * .5) * .32; aim.y = -.05 + Math.sin(time * .8) * .16; }
    const f = 1 - Math.exp(-dt * 13); sun.x += (aim.x - sun.x) * f; sun.y += (aim.y - sun.y) * f;
    const asp = W / H; cam.aspect = asp; cam.fov = asp < 1.45 ? 35 * Math.min(1.7, 1.45 / asp) : 35;
    cam.position.set(shot.x + sun.x * .16, shot.y + sun.y * .07, shot.z); cam.lookAt(shot.lx, shot.ly, shot.lz); if (shot.shift) cam.setViewOffset(W, H, shot.shift * W, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    ray.set(sun.x, sun.y, .5).unproject(cam).sub(cam.position); ray.multiplyScalar(-1 / Math.min(ray.z, -.05)); u.uRay.value.copy(ray);
    orb.material.uniforms.uAt.value.copy(cam.position).addScaledVector(ray, 4.8); ink.uniforms.at.value.set((sun.x * .5 + .5) * W * R, (.5 - sun.y * .5) * H * R);
    const dawn = u.uDawn.value, sway = calm ? 0 : Math.sin(time * .7) * .06 + sun.x * .12; wrap.uTurn.value = sway * bouquet;
    for (const p of all) {
      const far = Math.max(1, cam.position.z - p.head.z) / 6.5; toward(p.head, 1.5, tmp).sub(p.head); const d2 = (tmp.x * tmp.x + tmp.y * tmp.y) / (far * far), t = Math.exp(-d2 * .75) * u.uSunOn.value;
      p.warm += (t - p.warm) * clamp(dt * (t > p.warm ? 5 : .35)); const sf = p.type === 'sunflower';
      p.open = lerp(p.open, Math.max(sf ? .72 + .28 * p.warm : .22 + .78 * p.warm, dawn), clamp(dt * 4)) * (p.born !== undefined ? 1 : 1);
      // sunflowers turn all the way, the others only lean
      let gx, gy, gz; const l = Math.hypot(tmp.x, tmp.y) || 1, reach = Math.min(l, 2.3 * far) / l;
      if (sf) { gx = tmp.x * reach; gy = tmp.y * reach + .12 * far; gz = (p.in ? 1.5 : 1.15) * far; if (p.in) { gx += p.slot[0] * .5; gy += (p.slot[1] - 1.1) * .4; } } else { const k = (.15 + .3 * p.warm) / far; gx = p.face.x + tmp.x * reach * k; gy = p.face.y + tmp.y * reach * k; gz = p.face.z + (p.in ? .5 : .15); }
      const gl = Math.hypot(gx, gy, gz), st = 34 * p.spin, dp = Math.exp(-dt * 7.5);
      p.vel.x += (gx / gl - p.dir.x) * st * dt; p.vel.y += (gy / gl - p.dir.y) * st * dt; p.vel.z += (gz / gl - p.dir.z) * st * dt; p.vel.multiplyScalar(dp); p.dir.addScaledVector(p.vel, dt); p.dir.normalize();
      if (p.in) {
        const e = p.fly, [sx, sy, sz, ss] = p.slot, c = Math.cos(sway * bouquet), s = Math.sin(sway * bouquet), lift = Math.sin(Math.PI * e);
        const hx = sx * c + sz * s, hz = -sx * s + sz * c, rx = -sx * .28, rz = sz * .1;
        p.head.set(lerp(p.home.head.x, tie.x + hx, e), lerp(p.home.head.y, tie.y + sy, e) + lift * .5, lerp(p.home.head.z, tie.z + hz, e) + lift * .35);
        p.root.set(lerp(p.home.root.x, tie.x + rx, e), lerp(p.home.root.y, tie.y - .5 - Math.abs(sx) * .1, e) + lift * .4, lerp(p.home.root.z, tie.z + rz, e)); p.size = lerp(p.home.size, ss, e); p.leaves = lerp(1, .32, e);
        // stems rise inside the paper, then lean out over its edge
        p.ctl.set(lerp(lerp(p.root.x, p.head.x, .2), tie.x + hx * .6, e), lerp(lerp(p.root.y, p.head.y, .62), tie.y + sy * .9, e), lerp(lerp(p.root.z, p.head.z, .2), tie.z - .16, e));
      } else {
        if (p.up < 1 || p.growing) { const g = p.up; p.head.set(lerp(p.home.root.x, p.home.head.x, g), p.home.root.y + p.tall * g, lerp(p.home.root.z, p.home.head.z, g)); p.size = p.home.size * p.bloom; p.leaves = smooth(g * 1.6 - .5); p.open *= p.unfold; p.growing = p.up < 1 || p.bloom < 1 || p.unfold < 1; }
        p.ctl.set(lerp(p.root.x, p.head.x, .2), lerp(p.root.y, p.head.y, .62), lerp(p.root.z, p.head.z, .2));
      }
    }
    for (const k in beds) beds[k].write();
    if (petals.visible) {
      const wide = Math.min(1, asp / 1.62); year(time, dt, wide);
      if (onSix) {
        tmp.set((dx[3] + .32 * YH) * wide, DY + .42 * YH, DZ).project(cam); const near = Math.hypot((tmp.x - sun.x) * asp, tmp.y - sun.y) < .4;
        sixHeld = clamp(sixHeld + (near && moved ? dt / 1.1 : -dt * .8)); Y.heat = smooth(sixHeld); if (Y.turn < .16) Y.turn = sixHeld * .07 + (calm ? 0 : Math.sin(time * 26) * .004 * sixHeld);
        if (sixHeld >= 1) { const go = onSix; onSix = null; go(); }
      }
      petals.material.uniforms.uHeat.value = Y.heat;
    }
  }
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(post, flat); };
  function draw() {
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam);
    const B = blur.uniforms; B.t.value = rt.texture; B.cut.value = .62; B.d.value.set(1 / b1.width, 0); pass(blur, b2); B.t.value = b2.texture; B.cut.value = 0; B.d.value.set(0, 1 / b1.height); pass(blur, b1); B.t.value = b1.texture; B.d.value.set(2.2 / b1.width, 0); pass(blur, b2); B.t.value = b2.texture; B.d.value.set(0, 2.2 / b1.height); pass(blur, b1);
    pass(ink, null);
  }
  let last = performance.now();
  renderer.setAnimationLoop(now => {
    const gap = now - last; last = now; if (!running) return;
    slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 60) { slow = 0; if (best > 1 && devicePixelRatio > 1) best = 1; else if (sceneScale > .7) sceneScale -= .15; else if (blade.instanceCount > 9000) blade.instanceCount = 9000; size(); }
    step(Math.min(.05, gap / 1000)); draw();
  });
  size(); addEventListener('resize', size);

  /* ---- what the page can ask for ---- */
  const hit = V();
  return {
    shot, state: Y, beds, u, step, draw,
    get planted() { return picked.length; },
    point(x, y) { moved = true; aim.x = x / W * 2 - 1; aim.y = 1 - y / H * 2; },
    async enter() { gsap.to(ink.uniforms.uFade, { value: 1, duration: 1.6 }); gsap.to(u.uSunOn, { value: 1, duration: 2.2 }); await gsap.to(shot, { y: 2.35, z: 9, ly: 1.5, duration: calm ? .1 : 3.4, ease: 'power2.out' }); },
    plant(x, y) {
      if (picked.length >= MOST) return false;
      hit.set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position); let k = hit.y < -.01 ? -(cam.position.y - .05) / hit.y : 0, px, pz;
      if (k > 0 && k < 30) { px = cam.position.x + hit.x * k; pz = cam.position.z + hit.z * k; } else { pz = -1; px = cam.position.x - hit.x / hit.z * (cam.position.z - pz); }
      const z = clamp(pz, -1.4, 3.5), half = .5 * (cam.position.z - z) * Math.tan(cam.fov * Math.PI / 360) * 2 * cam.aspect * .88; px = clamp(px * (cam.position.z - z) / (cam.position.z - pz), -half, half);
      for (let i = 0; i < 12; i++) { const n = picked.find(p => Math.hypot(p.home.root.x - px, (p.home.root.z - z) * .6) < .5); if (!n) break; px += px >= n.home.root.x ? .3 : -.3; }
      const p = grow('sunflower', YELLOW, clamp(px, -half, half), z, rnd(1.2, 1.7), rnd(.33, .4), { up: 0, bloom: .001, unfold: 0, growing: true }); if (!p) return false; p.size = 0; p.head.copy(p.root); picked.push(p);
      const q = calm ? .3 : 1; gsap.to(p, { up: 1, duration: 1.5 * q, ease: 'power3.out' }); gsap.to(p, { bloom: 1, duration: 1.3 * q, delay: .5 * q, ease: 'back.out(1.7)' }); gsap.to(p, { unfold: 1, duration: 1.5 * q, delay: .8 * q, ease: 'power2.inOut' }); return true;
    },
    async gather() {
      // left flowers go to the left side, so stems don't cross
      const slots = SLOTS.slice(0, picked.length).sort((a, b) => a[0] - b[0]); [...picked].sort((a, b) => a.head.x - b.head.x).forEach((p, i) => p.slot = slots[i]);
      const q = calm ? .15 : 1, fl = [...picked, ...all.filter(p => p.slot && !picked.includes(p))]; bouquet = 1; wrap.show();
      fl.forEach((p, i) => { p.home = { root: p.root.clone(), head: p.head.clone(), size: p.size }; p.fly = 0; p.in = true; if (p.type === 'lavender' || p.type === 'sprig') p.face.set(p.slot[0] * .75, 1, .15); else p.face.set(p.slot[0] * .9, (p.slot[1] - 1) * .5, .8); // everything opens outward
        gsap.to(p, { fly: 1, duration: 1.9 * q, delay: (.1 + i * .075) * q, ease: 'power3.inOut' }); });
      gsap.to(shot, { y: 2.76, ly: 2.9, duration: 3 * q, ease: 'power2.inOut' });
      gsap.to(wrap.uWrap, { value: 1, duration: 1.7 * q, delay: 2.3 * q, ease: 'power2.inOut' }); await gsap.to(wrap.uBow, { value: 1, duration: 1 * q, delay: 3.6 * q, ease: 'back.out(1.9)' });
    },
    async writeYear() { petals.visible = true; gsap.to(Y, { loose: .0, duration: .1 }); await gsap.to(Y, { in: 1, duration: calm ? .3 : 4.2, ease: 'none' }); },
    holdSix() { return new Promise(r => onSix = r); },
    async newYear() {
      const q = calm ? .15 : 1; gsap.to(Y, { turn: 1, duration: 2.6 * q, ease: 'power2.inOut' }); gsap.to(Y, { loose: 1, duration: 3 * q, delay: 1 * q });
      gsap.to(u.uWind, { keyframes: [{ value: calm ? .25 : 2.4, duration: 1.4 }, { value: calm ? .25 : 1, duration: 3 }] });
      gsap.to(sky.material.uniforms.uRise, { value: 1, duration: 6 * q, delay: .9 * q, ease: 'power2.out' }); await gsap.to(u.uDawn, { value: 1, duration: 4.2 * q, delay: .9 * q, ease: 'sine.inOut' });
    },
    toCard() { const q = calm ? .1 : 1; gsap.killTweensOf(shot); gsap.killTweensOf(Y, 'out'); gsap.to(Y, { out: 1, duration: 3 * q, ease: 'power1.in' }); gsap.to(shot, { shift: .25, y: 2.5, ly: 2.45, z: 8.6, duration: 2 * q, ease: 'power3.inOut' }); },
    fromCard() { const q = calm ? .1 : 1; gsap.killTweensOf(shot); gsap.killTweensOf(Y, 'out'); gsap.to(Y, { out: 0, duration: 2 * q, ease: 'power2.out' }); gsap.to(shot, { shift: 0, y: 2.76, ly: 2.9, z: 9, duration: 1.6 * q, ease: 'power3.inOut' }); },
    cheer() { gsap.fromTo(u.uWind, { value: calm ? .25 : 2.2 }, { value: calm ? .25 : 1, duration: 1.8, ease: 'power2.out' }); picked.forEach((p, i) => p.vel.add(tmp.set(Math.sin(i * 2.4) * 1.6, 1.4, 0))); },
    picture() { step(0); draw(); const c = document.createElement('canvas'), k = canvas; c.width = Math.round(k.width * .5); c.height = k.height; c.getContext('2d').drawImage(k, 0, 0, c.width, c.height, 0, 0, c.width, c.height); return c; },
    pause(p) { running = !p; },
  };
}
