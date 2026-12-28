// What happens when: garden, bouquet, new year, then the card and the questions.
import { WORDS } from './words.js';
import { createGarden, NEED } from './garden.js';

const { gsap } = window, $ = id => document.getElementById(id), wait = s => new Promise(r => setTimeout(r, s * 1000));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const canvas = $('scene'); let garden = null, phase = 'load';
document.title = `For ${WORDS.name}`; $('loading').textContent = WORDS.loading;

/* ---- the garden ---- */
let saying = 0;
async function say(text, big) {
  const me = ++saying, b = $('say'); await gsap.to(b, { opacity: 0, y: -8, duration: b.textContent ? .35 : 0 }); if (me !== saying) return;
  b.textContent = text; b.className = big ? 'big' : ''; if (text) await gsap.fromTo(b, { opacity: 0, y: big ? 26 : 10 }, { opacity: 1, y: 0, duration: big ? 1.1 : .7, ease: 'power3.out' });
}
const offer = (label, fn) => { const b = $('go'); b.textContent = label; b.hidden = false; b.onclick = () => { b.hidden = true; canvas.focus({ preventScroll: true }); fn(); }; gsap.fromTo(b, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }); };

const moveSun = e => garden?.point(e.clientX, e.clientY);
function plantAt(x, y) {
  if (phase !== 'garden' || !garden.plant(x, y)) return;
  if (garden.planted === 1) say(WORDS.clicking);
  if (garden.planted === NEED) { say(''); offer(WORDS.gather, gather); }
}
async function gather() {
  phase = 'gather'; say(''); document.body.classList.add('show-cursor'); await garden.gather(); await garden.writeYear();
  phase = 'six'; document.body.classList.remove('show-cursor'); say(WORDS.turn); await Promise.race([garden.holdSix(), new Promise(r => skipSix = r)]);
  phase = 'dawn'; say(''); document.body.classList.add('show-cursor'); const up = garden.newYear(); await wait(calm ? .4 : 2.7); say(WORDS.wish, true); await up; offer(WORDS.openCard, openCard);
}
let skipSix = null;
addEventListener('pointermove', moveSun);
canvas.addEventListener('pointerdown', e => { moveSun(e); plantAt(e.clientX, e.clientY); });
canvas.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
  if (phase === 'six') return skipSix(); const n = garden?.planted || 0; plantAt(innerWidth * (.2 + .6 * ((n * .382 + .3) % 1)), innerHeight * (.66 + .16 * ((n * .618) % 1)));
});

/* ---- the card ---- */
// answers live only in this open page: nothing is stored in her browser, and sending them clears the form
const blank = () => ({ picks: {}, extra: '' }); let answers = blank();
const choicesOf = q => q.choices || WORDS.choices, p = (t, c = '') => el('p', { textContent: t, className: c });
const button = (label, cls, fn) => el('button', { type: 'button', className: cls, textContent: label, onclick: fn });

function page(back, ...kids) {
  const box = $('page'), b = $('back'); b.hidden = !back; b.onclick = back; keys = null;
  const fill = () => { box.inert = false; box.replaceChildren(...kids); $('card').scrollTop = 0; const h = box.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } gsap.fromTo(box.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: calm ? 0 : .55, stagger: calm ? 0 : .06, ease: 'power3.out', clearProps: 'transform' }); };
  gsap.killTweensOf(box); gsap.set(box, { opacity: 1 }); if (!box.children.length || calm) return fill();
  box.inert = true; gsap.to(box, { opacity: 0, duration: .18, onComplete: () => { gsap.set(box, { opacity: 1 }); fill(); } }); // inert, so a double click can't answer twice
}
let keys = null; $('back').querySelector('span').textContent = WORDS.back;
addEventListener('keydown', e => {
  if (phase !== 'card' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape' && !$('back').hidden) $('back').click(); else if (keys && !/INPUT|TEXTAREA/.test(e.target.tagName)) keys(e.key);
});
function openCard() {
  phase = 'card'; say(''); garden?.toCard(); $('card').hidden = false; canvas.tabIndex = -1; letter(); gsap.killTweensOf('#card');
  gsap.fromTo('#card', { xPercent: 100 }, { xPercent: 0, duration: calm ? 0 : 1.3, delay: calm ? 0 : .35, ease: 'power4.out' });
}
function closeCard() {
  phase = 'dawn'; garden.fromCard(); canvas.tabIndex = 0; gsap.killTweensOf('#card');
  gsap.to('#card', { xPercent: 100, duration: calm ? 0 : .9, ease: 'power3.in', onComplete: () => { $('card').hidden = true; $('page').replaceChildren(); offer(WORDS.openCard, openCard); $('go').focus({ preventScroll: true }); } });
}
function letter() {
  page(garden && closeCard, el('h1', { textContent: WORDS.name + ',' }), el('div', { className: 'letter' }, ...WORDS.letter.map(t => p(t))),
    el('div', { className: 'next' }, button(WORDS.toQuestions, 'main', () => ask(0))));
}
function ask(i) {
  const all = WORDS.questions, last = i === all.length, q = last ? { ask: WORDS.openAsk, note: WORDS.openNote, type: true, hint: WORDS.openHint } : all[i];
  const go = () => last ? finish() : ask(i + 1), back = () => i ? ask(i - 1) : letter(), many = el('div', { className: 'beds', role: 'img' }, ...Array.from({ length: all.length + 1 }, (_, k) => el('i', { className: k < i ? 'done' : k === i ? 'now' : '' })));
  many.setAttribute('aria-label', `Question ${i + 1} of ${all.length + 1}`);
  if (q.type) {
    const read = () => last ? answers.extra : answers.picks[q.ask] || '', input = el(last ? 'textarea' : 'input', { value: read(), maxLength: last ? 400 : 200, placeholder: q.hint || '' }); input.setAttribute('aria-label', q.note || q.ask);
    input.oninput = () => { if (last) answers.extra = input.value; else if (input.value.trim()) answers.picks[q.ask] = input.value; else delete answers.picks[q.ask]; }; input.onkeydown = e => { if (e.key === 'Enter' && !last) { garden?.cheer(); go(); } };
    page(back, many, el('h2', { className: 'ask', textContent: q.ask }), ...(q.note ? [p(q.note)] : []), input, button(last ? WORDS.finish : 'Next', 'main', () => { garden?.cheer(); go(); })); return;
  }
  const choose = c => { answers.picks[q.ask] = c; garden?.cheer(); go(); }, list = choicesOf(q);
  page(back, many, el('h2', { className: 'ask', textContent: q.ask }), ...(q.note ? [p(q.note)] : []), el('div', { className: 'choices' }, ...list.map(c => { const b = button(c, '', () => choose(c)); b.setAttribute('aria-pressed', answers.picks[q.ask] === c); return b; })),
    el('div', { className: 'foot' }, button('Skip', 'plain', () => { delete answers.picks[q.ask]; go(); })));
  keys = k => { const c = list[+k - 1]; if (c) choose(c); };
}

/* ---- her picture, and the copy of her answers ---- */
function groups() {
  const m = new Map(), put = (h, t) => m.set(h, [...(m.get(h) || []), t]), wishes = answers.extra.split('\n').map(t => t.trim()).filter(Boolean), mine = WORDS.choices[1];
  for (const c of [mine, ...WORDS.choices.filter(c => c !== mine)]) { for (const q of WORDS.questions) if (!q.type && !q.choices && answers.picks[q.ask] === c) put(c, q.list || q.ask); if (c === mine) for (const t of wishes) put(c, t); }
  for (const q of WORDS.questions) if ((q.type || q.choices) && answers.picks[q.ask]) put(q.list || q.ask, answers.picks[q.ask]); return [...m];
}
function picture() {
  const w = 1600, h = 1000, c = el('canvas', { width: w, height: h }), g = c.getContext('2d'), shot = garden?.picture(), x = 780, max = w - x - 70; g.fillStyle = '#eaf2ee'; g.fillRect(0, 0, w, h);
  if (shot) { const k = Math.max(700 / shot.width, h / shot.height), sw = 700 / k, sh = h / k; g.drawImage(shot, (shot.width - sw) / 2, (shot.height - sh) / 2, sw, sh, 0, 0, 700, h); }
  const font = (s, wt = 500) => `${wt} ${s}px "Anek Latin",sans-serif`; g.textBaseline = 'alphabetic'; g.fillStyle = '#0f3b34'; g.font = font(112, 800); const title = `${WORDS.name}’s 2027`; let ts = 112; while (g.measureText(title).width > max) g.font = font(ts -= 4, 800); g.fillText(title, x, 160);
  const lines = (t, s, wt) => { g.font = font(s, wt); const out = ['']; for (const word of t.split(' ')) { const n = (out.at(-1) + ' ' + word).trim(); if (g.measureText(n).width > max && out.at(-1)) out.push(word); else out[out.length - 1] = n; } return out; };
  const lay = k => { const rows = []; let y = 160; groups().forEach(([t, items], gi) => { const s = (gi ? 32 : 46) * k; y += (gi ? 58 : 84) * k; for (const l of lines(t, 28 * k, 700)) { rows.push([l, y, 28 * k, 700, '#b3215c']); y += 12 * k; } for (const it of items) for (const l of lines(it, s, gi ? 500 : 600)) { y += s * 1.22; rows.push([l, y, s, gi ? 500 : 600, '#0f3b34']); } }); return [rows, y]; };
  let k = 1.4, r = lay(k); while (r[1] > h - 60 && k > .4) r = lay(k -= .04); for (const [t, y, s, wt, col] of r[0]) { g.font = font(s, wt); g.fillStyle = col; g.fillText(t, x, y); } return c;
}
async function send() {
  const id = Array.from({ length: 20 }, () => (Math.random() * 36 | 0).toString(36)).join(''), list = WORDS.questions.flatMap(q => answers.picks[q.ask] ? [{ question: q.ask, answer: answers.picks[q.ask] }] : []);
  if (!list.length && !answers.extra.trim()) return true; // nothing answered, nothing to send
  const body = JSON.stringify({ id, wish: answers.extra, answers: list });
  for (let go = 0; go < 3; go++) { if (go) await wait(1.5); try { if ((await fetch('api/answers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })).ok) return true; } catch {} } return false;
}
function finish() {
  const pic = picture(), status = p(''); status.setAttribute('role', 'status'); send().then(ok => { if (!ok) status.textContent = WORDS.notSaved; });
  const alt = groups().map(([t, l]) => `${t}: ${l.join(', ')}`).join('. '); answers = blank();
  page(letter, el('h2', { className: 'ask', textContent: WORDS.endTitle }), el('img', { className: 'picture', src: pic.toDataURL('image/png'), alt }), button(WORDS.save, 'main', () => pic.toBlob(b => { const a = el('a', { href: URL.createObjectURL(b), download: 'my-2027.png' }); document.body.append(a); a.click(); a.remove(); })), p(WORDS.secret), status);
}

/* ---- start ---- */
async function start() {
  if (matchMedia('(hover:none) and (pointer:coarse)').matches) { $('loading').textContent = WORDS.onPhone; return; }
  await Promise.race([Promise.all(['800 40px "Anek Latin"', '400 20px "Playwrite IN"'].map(f => document.fonts.load(f))), wait(4)]).catch(() => {});
  try { garden = createGarden(canvas, WORDS, calm); } catch (e) { console.error(e); $('loading').remove(); document.body.classList.add('no-garden', 'show-cursor'); openCard(); return; }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); gsap.to('#loading', { opacity: 0, duration: .7, onComplete: () => $('loading').remove() }); garden.enter(); phase = 'garden'; await wait(calm ? .2 : 1.4); if (!garden.planted) say(WORDS.start);
}
window.app = { get phase() { return phase; }, get garden() { return garden; } };
start();
