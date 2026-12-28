// The bouquet's dressing: two sheets of paper, the cut stems, and a satin bow.
import * as THREE from '../vendor/three.js';
import { LIGHT } from './plants.js';

const PI = Math.PI, TAU = PI * 2;
const TURN = 'uniform vec3 uTie; uniform float uTurn; vec3 turn(vec3 q){ float c=cos(uTurn), s=sin(uTurn); return vec3(q.x*c+q.z*s, q.y, -q.x*s+q.z*c); }';

// a grid of points, bent into shape by at(u, v)
function patch(out, nu, nv, kind, at) {
  const b = out.p.length / 3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; out.p.push(...at(u, v)); out.uv.push(u, v); out.k.push(kind); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; out.i.push(a, a + 1, c, a + 1, c + 1, c); }
}
function mesh(out, material) {
  const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
  g.setAttribute('position', f(out.p, 3)); g.setAttribute('aUv', f(out.uv, 2)); g.setAttribute('aKind', f(out.k, 1)); g.setIndex(out.i); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.frustumCulled = false; return m;
}
const empty = () => ({ p: [], uv: [], k: [], i: [] });

/* paper: starts and ends at the front, so one edge folds over the other */
const LAP = .42, V0 = .16;
function sheet(tissue) {
  return (a, w) => {
    const f = -LAP + a * (TAU + LAP * 2), v = w * (1 + V0) - V0, back = (1 - Math.cos(f)) / 2, over = 1 + .07 * a;
    const ruff = tissue ? Math.sin(f * 11 + 1) * .55 + Math.sin(f * 23) * .35 : Math.sin(f * 8 + .6) * .5 + Math.sin(f * 15 + 2) * .28, pleat = Math.sin(f * 14 + .8) * .006;
    if (v < 0) { const k = -v / V0, r = .08 + .1 * k + ruff * .035 * k + pleat; return [Math.sin(f) * r * over, -.15 * k, Math.cos(f) * r * .9 * over]; }
    const r = (.08 + .8 * Math.pow(v, .9) + pleat * (1 - v) + ruff * (tissue ? .075 : .05) * v * v + .1 * Math.pow(v, 6)) * (tissue ? .95 : over);
    const corner = tissue ? 0 : .15 * Math.exp(-Math.pow((f - TAU - LAP) / .42, 2)) + .1 * Math.exp(-Math.pow((f + LAP) / .4, 2));
    const top = (tissue ? .74 : .55) + (tissue ? .74 : .72) * Math.pow(back, .8) + corner * Math.pow(Math.max(v, 0), 6) + ruff * (tissue ? .05 : .025) * v;
    return [Math.sin(f) * r, v * top, Math.cos(f) * r * .58 - back * .08 * v];
  };
}

/* ribbon: a path, a half width across it, and a little bulge so it catches light like satin */
function ribbon(out, kind, n, path) {
  const e = 1e-3, sub = (a, b) => a.map((v, i) => v - b[i]), norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  patch(out, 8, n, kind, (u, t) => {
    const { p, w } = path(t), T = norm(sub(path(Math.min(1, t + e)).p, path(Math.max(0, t - e)).p)), N = norm(cross(T, w)), s = u * 2 - 1, h = Math.hypot(...w);
    return p.map((v, i) => v + w[i] * s + N[i] * h * .22 * (1 - s * s));
  });
}
function bow() {
  const out = empty();
  const loop = (side, len, tilt, wide, z0) => ribbon(out, 0, 44, t => {
    const a = t * TAU, open = (1 - Math.cos(a)) / 2, c = Math.cos(tilt), s = Math.sin(tilt), x = len * open, y = -.028 * Math.sin(a) * (.4 + open) - .05 * open * open, h = .024 + wide * Math.pow(Math.sin(t * PI), .75);
    return { p: [side * (x * c - y * s), x * s + y * c, z0 + .085 * Math.sin(a) * (.35 + open * .65)], w: [side * -s * h, c * h, .22 * h] };
  });
  const tail = (side, len, sway, z0) => ribbon(out, 1, 30, t => {
    const x = side * (.02 + sway * t + .035 * Math.sin(t * 5.2)), h = .024 + .042 * Math.pow(t, .6), tw = Math.sin(t * 5 + side) * .55;
    return { p: [x, -.02 - len * t, z0 + .045 * Math.sin(t * 5.4)], w: [h * Math.cos(tw), side * h * .28, h * Math.sin(tw)] };
  });
  tail(-1, .45, .2, .115); tail(1, .4, .24, .12);
  for (const s of [-1, 1]) { loop(s, .4, -.13, .062, .125); loop(s, .29, .5, .05, .135); }
  patch(out, 40, 6, 2, (u, v) => { const a = u * TAU, r = .104 + .008 * Math.sin(v * PI) + .004 * Math.sin(v * 19); return [Math.sin(a) * r, (v - .5) * .1, Math.cos(a) * r]; });
  patch(out, 16, 14, 3, (u, v) => { const a = u * TAU, b = (v - .5) * PI, r = 1 + .05 * Math.sin(a * 5); return [Math.sin(a) * Math.cos(b) * .05 * r, Math.sin(b) * .066, .19 + Math.cos(a) * Math.cos(b) * .045 * r]; });
  return out;
}
function stems() {
  const out = empty();
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4, q = Math.sqrt((i + .5) / 15), x = Math.cos(a) * q, z = Math.sin(a) * q, len = .4 + .07 * Math.sin(i * 5.3);
    patch(out, 6, 5, i / 15, (u, v) => { const b = u * TAU, k = .055 + .135 * v; return [x * k + Math.cos(b) * .015, .04 - len * v, z * k * .8 + Math.sin(b) * .015]; });
  }
  return out;
}

export function createWrap(u, tie) {
  const uniforms = { ...u, uTie: { value: tie }, uTurn: { value: 0 }, uWrap: { value: 0 }, uBow: { value: 0 } };
  const paper = tissue => {
    const out = empty(), at = sheet(tissue); patch(out, 190, 26, 0, at);
    return mesh(out, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms, vertexShader: `${TURN} uniform float uWrap; attribute vec2 aUv; varying vec3 vP, vN; varying vec2 q;
        void main(){ q = aUv; float k = smoothstep(0., 1., uWrap*1.5 - abs(aUv.x-.5)); vec3 l = position; l.y = mix(l.y - .5, l.y, k); vP = uTie + turn(l); vN = turn(normal); gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: `${LIGHT} uniform float uWrap; varying vec3 vP, vN; varying vec2 q;
        void main(){
          if (abs(q.x-.5) > uWrap*.5 + .001 || uWrap < .01) discard;
          float f = ${(-LAP).toFixed(2)} + q.x*${(TAU + LAP * 2).toFixed(4)}, v = q.y*${(1 + V0).toFixed(2)} - ${V0.toFixed(2)}; vec3 n = normalize(vN)*(gl_FrontFacing?1.:-1.);
          vec3 c = ${tissue ? 'vec3(1.,.76,.84)' : 'gl_FrontFacing ? vec3(.93,.9,.9) : vec3(.93,.86,.92)'};
          c *= 1. - .1*pow(.5+.5*sin(f*14.+.8), 4.)*(1.-smoothstep(.1, .95, v)) - .16*(1.-smoothstep(0., .3, abs(v))); // creases running to the ribbon
          ${tissue ? '' : `c = mix(c, vec3(.95,.45,.64), smoothstep(.945,.95,v)*(1.-smoothstep(.972,.977,v))); // a thin line along the edge
          if (q.x < .5) c *= 1. - .2*(1.-smoothstep(${LAP.toFixed(2)}, ${(LAP + .22).toFixed(2)}, f))*smoothstep(0., .2, v); // shadow under the fold
          c = mix(c, vec3(.95,.45,.64), smoothstep(.988, .99, q.x)*(1.-smoothstep(.9955, .9965, q.x))*step(0., v));`}
          n = normalize(n + vec3(0.,.6,.5)); gl_FragColor = vec4(shade(c, n, vP, .5), 1.);
        }` }));
  };
  const solid = (out, frag) => mesh(out, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms, vertexShader: `${TURN} uniform float uBow, uWrap; attribute vec2 aUv; attribute float aKind; varying vec3 vP, vN; varying vec2 q; varying float vK;
      void main(){ q = aUv; vK = aKind; vP = uTie + turn(${frag === STEM ? 'position*vec3(1., uWrap, 1.)' : 'position*vec3(uBow, uBow, mix(.8, 1., uBow))'}); vN = turn(normal); gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`, fragmentShader: LIGHT + frag }));
  const all = [paper(true), paper(false), solid(stems(), STEM), solid(bow(), SATIN)]; for (const m of all) m.visible = false;
  return { all, uWrap: uniforms.uWrap, uBow: uniforms.uBow, uTurn: uniforms.uTurn, show() { for (const m of all) m.visible = true; } };
}
const STEM = `varying vec3 vP, vN; varying vec2 q; varying float vK;
  void main(){ vec3 c = mix(vec3(.36,.56,.22), vec3(.56,.74,.34), vK); c = mix(c, vec3(.86,.92,.66), smoothstep(.93,.96,q.y)); vec3 n = normalize(vN); if (dot(n, cameraPosition-vP) < 0.) n = -n; gl_FragColor = vec4(shade(c, n, vP, .2), .8); }`;
const SATIN = `varying vec3 vP, vN; varying vec2 q; varying float vK;
  void main(){
    float s = q.x*2.-1.; if (vK > .5 && vK < 1.5 && q.y > 1. - .13*(1.-abs(s))) discard; // the tails are cut to a V
    vec3 V = normalize(cameraPosition - vP), n = normalize(vN); bool inside = dot(n, V) < 0.; if (inside) n = -n;
    float loop = vK < .5 ? 1. : 0., back = loop*step(.5, q.y), pinch = vK < .5 ? pow(abs(cos(q.y*3.1416)), 3.) : vK < 1.5 ? pow(1.-q.y, 5.) : .55;
    float folds = vK > 1.5 ? sin((vK > 2.5 ? q.x*2. : q.y)*26.) : sin(s*9. + 1.2); n = normalize(n + vec3(0., folds*.42*pinch, 0.));
    vec3 c = mix(vec3(.9,.2,.46), vec3(.98,.36,.58), .5+.5*folds*pinch); c *= 1. - .42*pinch*(.5-.5*folds) - .4*back; if (vK > 2.5) c *= 1.06;
    c = mix(c, c*1.18+.05, smoothstep(.86,.9,abs(s))*step(vK,1.5)*(1.-back)); // woven edge
    vec3 lit = shade(c, n, vP, .25), hot = normalize(sunAt(vP, 1.1) - vP); float sheen = pow(max(dot(n, normalize(V + normalize(vec3(-.35,.75,.5)))), 0.), 16.), glint = pow(max(dot(n, normalize(V + hot)), 0.), 20.);
    lit += vec3(1.,.78,.86)*(sheen*mix(.1,.42,uDawn) + glint*.35*uSunOn*(1.-uDawn))*(1.-.7*back); gl_FragColor = vec4(lit, .72);
  }`;
