// Copy the online answers to answers-online.json:
//   npx vercel env pull .env.local
//   node --env-file=.env.local tools/get-answers.mjs
import { writeFile } from 'node:fs/promises';

const { KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = process.env;
if (!url || !token) { console.error('Missing store details. Run: npx vercel env pull .env.local'); process.exit(1); }
const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: '["HVALS","answers"]' });
const d = await r.json();
if (!r.ok || d.error) { console.error('The store said:', d.error || r.status); process.exit(1); }
const all = d.result.map(x => JSON.parse(x)).sort((a, b) => a.at.localeCompare(b.at));
await writeFile(process.env.ANSWERS_FILE || new URL('../answers-online.json', import.meta.url), JSON.stringify(all, null, 2) + '\n');
console.log(`${all.length} saved to answers-online.json`);
