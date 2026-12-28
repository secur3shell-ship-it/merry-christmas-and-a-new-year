// Flower shapes. Every plant (stem, leaves, petals, centre) is one mesh, drawn many times.
import * as THREE from '../vendor/three.js';

const TAU = Math.PI * 2;
const SHAPE = {
  long: v => Math.pow(Math.sin(Math.PI * Math.pow(v * .97 + .02, .8)), .8),
  wide: v => Math.pow(Math.sin(Math.PI * Math.pow(v * .93 + .02, 1.35)), .62),
  round: v => Math.pow(Math.sin(Math.PI * Math.pow(v * .9 + .05, 1.1)), .5),
  lily: v => Math.pow(Math.sin(Math.PI * Math.pow(v * .985 + .008, .88)), .92),
  thin: v => Math.pow(Math.sin(Math.PI * (v * .9 + .06)), .4),
  notch: v => .25 + .75 * v * v,
};

/* rings: n petals, len, wid, pitch (0 flat, 1.5 upright), r (distance from centre), z (height on the head) */
export const SPECIES = {
  sunflower: { rings: [{ n: 21, len: .7, wid: .15, pitch: .02, r: .33, z: 0 }, { n: 21, len: .62, wid: .14, pitch: .3, r: .32, z: .04 }], shape: 'long', seg: [2, 6], curl: -.12, cup: .5, disc: [.4, .13], seeds: 1, stem: .042, leaves: [[.34, 0, .62, .24], [.5, 2.4, .55, .22], [.66, 4.4, .42, .17]], deep: [.95, .46, .02], tip: [1, .78, .1], centre: [.3, .15, .05] },
  cosmos: { rings: [{ n: 8, len: .9, wid: .34, pitch: .22, r: .1, z: 0 }], shape: 'wide', seg: [4, 5], curl: -.1, cup: .2, disc: [.17, .1], stem: .028, leaves: [[.4, 1, .5, .04], [.55, 3.6, .5, .04], [.3, 5, .5, .04]], deep: [.62, .08, .34], centre: [1, .74, .12] },
  daisy: { rings: [{ n: 17, len: .72, wid: .115, pitch: .12, r: .25, z: 0 }], shape: 'thin', seg: [2, 3], curl: -.12, cup: .2, disc: [.3, .16], stem: .035, leaves: [[.12, 0, .6, .12], [.16, 2.3, .55, .12]], deep: [.78, .84, .86], centre: [1, .7, .06] },
  poppy: { rings: [{ n: 3, len: .95, wid: .72, pitch: .62, r: .04, z: 0 }, { n: 3, len: .85, wid: .66, pitch: .85, r: .04, z: .02 }], shape: 'round', seg: [4, 5], curl: -.24, cup: .36, disc: [.15, .16], stem: .026, leaves: [[.12, 0, .6, .14], [.2, 3, .6, .14]], deep: [.2, .02, .06], centre: [.14, .2, .1] },
  tulip: { rings: [{ n: 3, len: 1.25, wid: .5, pitch: 1.28, r: .16, z: 0 }, { n: 3, len: 1.2, wid: .5, pitch: 1.36, r: .12, z: .02 }], shape: 'round', seg: [4, 5], curl: .1, cup: .42, disc: [.12, .08], stem: .06, leaves: [[.03, 0, 1.6, .22], [.05, 3, 1.4, .2]], deep: [.98, .6, .42], centre: [.3, .4, .1] },
  marigold: { rings: [{ n: 14, len: .62, wid: .2, pitch: .05, r: .32, z: 0 }, { n: 13, len: .55, wid: .2, pitch: .45, r: .26, z: .12 }, { n: 11, len: .46, wid: .19, pitch: .8, r: .17, z: .2 }, { n: 8, len: .36, wid: .17, pitch: 1.15, r: .08, z: .26 }], shape: 'wide', seg: [2, 3], curl: -.2, cup: .7, disc: [.1, .2], stem: .05, leaves: [[.4, .5, .6, .16], [.6, 3, .6, .16], [.25, 4.6, .6, .16]], deep: [.72, .16, .01], centre: [.8, .3, .02] },
  cornflower: { rings: [{ n: 10, len: .8, wid: .24, pitch: .4, r: .16, z: 0 }, { n: 9, len: .5, wid: .16, pitch: .95, r: .1, z: .06 }], shape: 'notch', seg: [2, 3], curl: -.1, cup: .5, disc: [.16, .16], stem: .026, leaves: [[.3, 0, .6, .05], [.5, 2.6, .5, .05]], deep: [.1, .12, .5], centre: [.3, .1, .45] },
  lavender: { rings: Array.from({ length: 11 }, (_, i) => ({ n: 5, len: .34 - i * .014, wid: .16 - i * .007, pitch: .75 + i * .04, r: .05, z: i * .3 })), shape: 'round', seg: [2, 2], curl: 0, cup: .6, disc: [.05, .05], stem: .034, leaves: [[.12, 0, .8, .05], [.16, 2, .8, .05], [.2, 4, .7, .05]], deep: [.24, .16, .5], centre: [.4, .3, .7] },
  lily: { rings: [{ n: 3, len: 1.08, wid: .2, pitch: .6, r: .05, z: 0 }, { n: 3, len: 1.05, wid: .33, pitch: .68, r: .05, z: .02 }], shape: 'lily', seg: [4, 9], curl: -.62, cup: .42, disc: [.05, .05], stamens: 6, stripe: [.93, .16, .42, .62], stem: .036, leaves: [[.2, 0, .85, .09], [.32, 2.2, .85, .09], [.44, 4.3, .8, .085], [.56, .9, .7, .08], [.68, 3.2, .6, .07]], deep: [.78, .9, .42], centre: [.6, .75, .3] },
  sprig: { rings: Array.from({ length: 8 }, (_, i) => ({ n: 3, len: .85 - i * .055, wid: .34 - i * .022, pitch: .5 + i * .06, r: .03, z: i * .34 - .9 })), shape: 'round', seg: [2, 4], curl: -.12, cup: .3, disc: [.03, .03], stem: .03, leaves: [[.4, 0, .5, .16], [.55, 2.6, .5, .16], [.7, 4.6, .5, .16]], deep: [.34, .52, .42], centre: [.5, .7, .6] },
};

function geometry(s) {
  const pos = [], nor = [], uv = [], fold = [], kind = [], idx = [];
  const grid = (nu, nv, at) => {
    const base = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = at(i / nu, j / nv); pos.push(...p.p); nor.push(...p.n); uv.push(...p.uv); fold.push(...p.f); kind.push(p.k); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  grid(5, 8, (a, t) => ({ p: [a * TAU, t, s.stem], n: [0, 0, 1], uv: [a, t], f: [0, 0, 0, 0], k: 0 }));
  for (const [t, az, len, wid] of s.leaves) grid(2, 5, (a, v) => {
    const u = a * 2 - 1, w = Math.pow(Math.sin(Math.PI * Math.pow(v * .98 + .01, .75)), .8);
    return { p: [u * w * wid, v * len, Math.abs(u) * w * wid * .35], n: [-u * .4, 0, 1], uv: [u, v], f: [az, t, 0, 0], k: 1 };
  });
  s.rings.forEach((r, ri) => {
    for (let k = 0; k < r.n; k++) {
      const h = Math.sin((k + 1) * 12.9898 + ri * 78.233) * 43758.5453, j = (h - Math.floor(h)) * 2 - 1, len = r.len * (1 + j * .09);
      const z = (u, v) => s.curl * v * v * len + s.cup * u * u * r.wid;
      grid(s.seg[0], s.seg[1], (a, v) => {
        const u = a * 2 - 1, w = SHAPE[s.shape](v) * r.wid, e = .02;
        const dx = (z(u + e, v) - z(u - e, v)) / (2 * e * Math.max(w, .02)), dy = (z(u, v + e) - z(u, v - e)) / (2 * e * len), l = Math.hypot(dx, dy, 1);
        return { p: [u * w, v * len, z(u, v)], n: [-dx / l, -dy / l, 1 / l], uv: [u, v], f: [(k + ri * .5) / r.n * TAU + j * .06, r.pitch + j * .09, r.r, r.z], k: 2 };
      });
    }
  });
  const [R, dome] = s.disc, topZ = Math.max(...s.rings.map(r => r.z));
  grid(18, 4, (a, v) => { const x = Math.cos(a * TAU) * v * R, y = Math.sin(a * TAU) * v * R, z = (1 - v * v) * dome + .03 + topZ; const n = [x * dome * 3, y * dome * 3, R]; const l = Math.hypot(...n); return { p: [x, y, z], n: n.map(c => c / l), uv: [Math.cos(a * TAU) * v, Math.sin(a * TAU) * v], f: [0, 0, 0, 0], k: 3 }; });
  // stamens: thin stalks with a rust-coloured tip
  for (let k = 0; k < (s.stamens || 0); k++) { const a = (k + .25) / s.stamens * TAU, c = Math.cos(a), d = Math.sin(a); grid(3, 7, (o, v) => { const tip = v > .8, w = (tip ? .034 : .011) * Math.sin(o * TAU), h = (tip ? .034 : .011) * Math.cos(o * TAU), out = .05 + .3 * v * v; return { p: [c * out - d * w, d * out + c * w, .08 + .72 * v + h * .6], n: [-d * Math.sin(o * TAU), c * Math.sin(o * TAU), Math.cos(o * TAU)], uv: [o, v], f: [0, 0, 0, 0], k: 4 }; }); }
  const g = new THREE.InstancedBufferGeometry(), f32 = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
  g.setAttribute('position', f32(pos, 3)); g.setAttribute('normal', f32(nor, 3)); g.setAttribute('aUv', f32(uv, 2)); g.setAttribute('aFold', f32(fold, 4)); g.setAttribute('aKind', f32(kind, 1)); g.setIndex(idx);
  return g;
}

// sunflower centre: seeds placed by the golden angle, as in the real flower
function seedTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = 126;
  g.translate(128, 128); g.fillStyle = '#2a1206'; g.beginPath(); g.arc(0, 0, 128, 0, TAU); g.fill();
  for (let i = 0; i < 760; i++) {
    const q = Math.sqrt((i + .5) / 760), a = i * Math.PI * (3 - Math.sqrt(5)), x = Math.cos(a) * q * R, y = Math.sin(a) * q * R;
    g.fillStyle = q < .32 ? `rgb(${110 - q * 90},${104 - q * 130},38)` : q < .72 ? `rgb(${84 + q * 20},${38},14)` : `rgb(${120 + q * 110},${60 + q * 60},16)`;
    g.beginPath(); g.arc(x, y, 2 + q * 2.6, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,196,84,${.15 + q * .6})`; g.beginPath(); g.arc(x - 1, y - 1, 1.2, 0, TAU); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export const LIGHT = `
  uniform float uTime, uSunOn, uDawn, uWind; uniform vec3 uRay;
  vec3 wind(vec3 p){ float a = sin(uTime*.9 + p.x*.45 + p.z*.3) + .5*sin(uTime*1.9 + p.x*1.1 + p.z*.6); return vec3(a, 0., a*.35) * uWind; }
  // her cursor, brought to the same depth as the thing being lit
  vec3 sunAt(vec3 p, float ahead){ return cameraPosition + uRay * (cameraPosition.z - p.z - ahead); }
  vec3 shade(vec3 base, vec3 n, vec3 p, float thin){
    vec3 d = sunAt(p, 1.1) - p; float far = max(cameraPosition.z - p.z, 1.) / 7.;
    vec3 L = normalize(d); float fall = uSunOn * .92 / (1. + dot(d.xy, d.xy) * .85 / (far*far));
    vec3 moon = base * vec3(.27,.4,.56) * (.74 + .4*n.y);
    vec3 sun = base * vec3(1.05,.86,.6) * fall * (max(dot(n,L),0.)*1.05 + thin*max(dot(-n,L),0.) + .32);
    vec3 D = normalize(vec3(-.3,.5,.55));
    vec3 day = base * (vec3(.76,.77,.82)*(.86 + .14*n.y) + vec3(.62,.48,.3)*(max(dot(n,D),0.) + thin*max(dot(-n,D),0.)));
    vec3 c = mix(moon, day, uDawn) + sun * mix(1., .3, uDawn);
    float fog = 1. - exp(-max(cameraPosition.z - p.z - 9., 0.) * mix(.03, .015, uDawn));
    return mix(c, mix(vec3(.05,.12,.18), vec3(.93,.8,.82), uDawn), fog);
  }`;

export class Bed {
  constructor(name, uniforms, max) {
    const s = SPECIES[name], g = geometry(s); this.name = name; this.max = max; this.plants = [];
    this.a = {}; for (const [k, n] of [['iRoot', 3], ['iCtl', 3], ['iHead', 3], ['iDir', 3], ['iMisc', 4], ['iCol', 3]]) { const at = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); this.a[k] = at; }
    g.instanceCount = 0; this.g = g;
    const m = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...uniforms, uDeep: { value: new THREE.Vector3(...s.deep) }, uCentre: { value: new THREE.Vector3(...s.centre) }, uSeeds: { value: s.seeds || 0 }, uStripe: { value: new THREE.Vector4(...(s.stripe || [0, 0, 0, 0])) }, uSeedMap: { value: s.seeds ? seedTexture() : null } },
      vertexShader: `${LIGHT}
        attribute vec2 aUv; attribute vec4 aFold; attribute float aKind;
        attribute vec3 iRoot, iCtl, iHead, iDir, iCol; attribute vec4 iMisc; // size, seed, open, leaves
        varying vec3 vN, vP, vCol; varying vec2 vUv2; varying float vKind, vSeed;
        void main(){
          float len = distance(iRoot, iHead), size = iMisc.x;
          vec3 H = iHead + wind(iHead + iMisc.y) * len * .035, C = iCtl + wind(iHead + iMisc.y) * len * .008, w, n;
          if (aKind < 1.5) {
            float t = aKind < .5 ? position.y : aFold.y, k = 1. - t;
            vec3 P = iRoot*k*k + C*2.*k*t + H*t*t, T = normalize((C - iRoot)*k + (H - C)*t + vec3(0.,1e-4,0.));
            vec3 S = normalize(cross(T, vec3(.13,.02,1.))), B = cross(S, T);
            if (aKind < .5) { n = S*cos(position.x) + B*sin(position.x); w = P + n * position.z * size * mix(1.3, .85, t) * smoothstep(0., .1, len); }
            else {
              float az = aFold.x + iMisc.y*6.; vec3 o = normalize(S*cos(az) + B*sin(az)), side = cross(T, o); float y = position.y;
              vec3 along = o*.86 + T*(.75 - y*1.1);
              w = P + (along*y + side*position.x + T*position.z) * size * iMisc.w * (len > .01 ? 1. : 0.);
              n = normalize(T + side*normal.x - o*.3);
            }
          } else {
            vec3 Z = normalize(iDir), X = normalize(cross(vec3(0.,1.,.001), Z)), Y = cross(Z, X), q, m;
            if (aKind > 2.5) { q = position; m = normal; if (aKind > 3.5) { q.xy *= mix(.3, 1., iMisc.z); q.z *= mix(.8, 1., iMisc.z); } }
            else {
              float p = mix(1.42, aFold.y, iMisc.z) + sin(uTime*1.3 + aFold.x*3. + iMisc.y*9.)*.025*uWind, c = cos(p), s = sin(p), grow = mix(.55, 1., iMisc.z);
              q = vec3(position.x, position.y*c - position.z*s, position.y*s + position.z*c) * grow; m = vec3(normal.x, normal.y*c - normal.z*s, normal.y*s + normal.z*c);
              q.y += aFold.z; q.z += aFold.w; float a = aFold.x + iMisc.y*6.283, ca = cos(a), sa = sin(a);
              q.xy = vec2(q.x*ca - q.y*sa, q.x*sa + q.y*ca); m.xy = vec2(m.x*ca - m.y*sa, m.x*sa + m.y*ca);
            }
            w = H + (X*q.x + Y*q.y + Z*q.z) * size; n = X*m.x + Y*m.y + Z*m.z;
          }
          vN = n; vP = w; vCol = iCol; vUv2 = aUv; vKind = aKind; vSeed = iMisc.y;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
        }`,
      fragmentShader: `${LIGHT}
        uniform vec3 uDeep, uCentre; uniform vec4 uStripe; uniform float uSeeds; uniform sampler2D uSeedMap;
        varying vec3 vN, vP, vCol; varying vec2 vUv2; varying float vKind, vSeed;
        void main(){
          vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.), c; float thin = .55;
          if (vKind < .5) c = mix(vec3(.13,.3,.14), vec3(.34,.5,.2), vUv2.y);
          else if (vKind < 1.5) { c = mix(vec3(.12,.34,.19), vec3(.33,.55,.24), vUv2.y*.7 + vSeed*.3); c *= .82 + .3*smoothstep(.12, 0., abs(vUv2.x)) + .1*sin(vUv2.y*34. - abs(vUv2.x)*9.); }
          else if (vKind < 2.5) {
            c = mix(uDeep, vCol, smoothstep(-.05, .55, vUv2.y)); c = mix(c, min(vCol*1.18 + .06, 1.), smoothstep(.55, 1., vUv2.y)*.6);
            if (uStripe.w > 0.) { // lilies: a coloured streak down the middle, and freckles near the throat
              float mild = vCol.g > .9 ? .3 : 1., spot = smoothstep(.32, .2, length(fract(vUv2*vec2(4.5,13.) + vec2(floor(vUv2.y*13.)*.5, 0.)) - .5)); c = mix(c, uStripe.rgb, uStripe.w*mild*exp(-vUv2.x*vUv2.x*9.)*smoothstep(.1,.35,vUv2.y)*smoothstep(1.,.6,vUv2.y));
              c = mix(c, uStripe.rgb*.75, spot*mild*.7*smoothstep(.14,.24,vUv2.y)*smoothstep(.62,.4,vUv2.y)); c = mix(c, vec3(1.), .5*smoothstep(.72,1.,abs(vUv2.x))*step(vCol.g,.7)*step(.7,vCol.b)); }
            c *= .9 + .12*cos(vUv2.x*11.) ; c *= 1. - .24*smoothstep(.68, 1., abs(vUv2.x)); if (!gl_FrontFacing) c *= .93;
          } else if (vKind > 3.5) { thin = 0.; c = vUv2.y > .74 ? vec3(.62,.24,.07) : vec3(.84,.92,.62); }
          else { thin = 0.; c = uSeeds > .5 ? texture2D(uSeedMap, vUv2*.5 + .5).rgb * 1.25 : uCentre * (.72 + .4*step(.5, fract(sin(dot(floor(vUv2*7.), vec2(12.9,78.2)))*43758.5))); }
          gl_FragColor = vec4(shade(c, n, vP, thin), 1.);
        }`,
    });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false;
  }
  add(p) { if (this.plants.length >= this.max) return null; p.bed = this; p.i = this.plants.length; this.plants.push(p); this.g.instanceCount = this.plants.length; this.a.iCol.setXYZ(p.i, ...p.col); this.a.iCol.needsUpdate = true; return p; }
  write() {
    const a = this.a;
    for (const p of this.plants) {
      const i = p.i; a.iRoot.setXYZ(i, p.root.x, p.root.y, p.root.z); a.iHead.setXYZ(i, p.head.x, p.head.y, p.head.z); a.iCtl.setXYZ(i, p.ctl.x, p.ctl.y, p.ctl.z);
      a.iDir.setXYZ(i, p.dir.x, p.dir.y, p.dir.z); a.iMisc.setXYZW(i, p.size, p.seed, p.open, p.leaves);
    }
    a.iRoot.needsUpdate = a.iHead.needsUpdate = a.iCtl.needsUpdate = a.iDir.needsUpdate = a.iMisc.needsUpdate = true;
  }
}
