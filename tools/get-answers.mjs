// Copy the online answers to answers-online.json:
//   npm install
//   put DATABASE_URL=... in .env.local (Neon's page, Connect button; git ignores this file)
//   node --env-file=.env.local tools/get-answers.mjs
import { writeFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) { console.error('Missing DATABASE_URL. Copy it from Neon into .env.local'); process.exit(1); }
const sql = neon(process.env.DATABASE_URL);
const all = await sql`SELECT id, at, answers, wish FROM answers ORDER BY at`;
await writeFile(process.env.ANSWERS_FILE || new URL('../answers-online.json', import.meta.url), JSON.stringify(all, null, 2) + '\n');
console.log(`${all.length} saved to answers-online.json`);
