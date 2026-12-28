// Run the page on this computer:  node tools/preview.mjs
// Answers given here are saved to answers.json next to index.html.
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { clean } from '../api/_clean.mjs';

const root = new URL('../', import.meta.url), port = Number(process.env.PORT || 8000);
const store = process.env.ANSWERS_FILE || new URL('answers.json', root);

const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2' };

async function save(entry) {
  let all = [];
  try { all = JSON.parse(await readFile(store, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  await writeFile(store, JSON.stringify([...all.filter(a => a.id !== entry.id), entry], null, 2) + '\n');
}

http.createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const reply = (code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
  try {
    // only the page's own files are served, never the notes or saved answers
    const file = path === '/' ? 'index.html' : path.slice(1), type = TYPES[file.split('.').pop()];
    if (req.method === 'GET' && /^(index\.html|style\.css|(js|vendor)\/[\w-]+(\.[\w-]+)*)$/.test(file) && type) {
      try { return reply(200, await readFile(new URL(file, root)), type); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    }
    if (req.method === 'POST' && path === '/api/answers') {
      let raw = ''; for await (const c of req.setEncoding('utf8')) { raw += c; if (raw.length >= 10000) return reply(400, '{"saved":false}'); }
      const entry = clean(raw); if (!entry) return reply(400, '{"saved":false}');
      await save(entry); console.log('Answers saved.'); return reply(200, '{"saved":true}');
    }
    reply(404, 'Not found', 'text/plain');
  } catch (e) { console.error(e.message); reply(500, '{"saved":false}'); }
}).listen(port, () => {
  console.log(`On this computer:  http://localhost:${port}`);
  for (const [name, list] of Object.entries(networkInterfaces())) for (const a of list)
    if (a.family === 'IPv4' && /^(wl|en|eth)/.test(name)) console.log(`On your phone:     http://${a.address}:${port}`);
});
