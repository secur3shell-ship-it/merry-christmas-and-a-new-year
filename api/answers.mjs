// Vercel function: stores one set of answers per visitor in Upstash Redis.
// There is no way to read answers through this address; use tools/get-answers.mjs.
import { clean } from './_clean.mjs';

const KEY = 'answers', MOST = 200;

async function redis(...command) {
  const r = await fetch(process.env.KV_REST_API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` },
    body: JSON.stringify(command),
  });
  const d = await r.json();
  if (!r.ok || d.error) throw new Error(d.error || `store replied ${r.status}`);
  return d.result;
}

export async function POST(request) {
  const raw = await request.text();
  const entry = raw.length < 10000 ? clean(raw) : null;
  if (!entry) return Response.json({ saved: false }, { status: 400 });
  try {
    if (await redis('HLEN', KEY) >= MOST && !await redis('HEXISTS', KEY, entry.id)) return Response.json({ saved: false }, { status: 429 });
    await redis('HSET', KEY, entry.id, JSON.stringify(entry));
    return Response.json({ saved: true });
  } catch (e) {
    console.error('Could not store answers:', e.message);
    return Response.json({ saved: false }, { status: 503 });
  }
}
