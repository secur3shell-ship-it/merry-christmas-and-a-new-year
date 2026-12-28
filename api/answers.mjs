// Vercel function: stores each set of answers as a row in Neon Postgres.
// There is no way to read answers through this address; use Neon's own page or tools/get-answers.mjs.
import { neon } from '@neondatabase/serverless';
import { clean } from './_clean.mjs';

const MOST = 200; // the link is open to anyone, so stop at a sensible number

export async function POST(request) {
  const raw = await request.text();
  const entry = raw.length < 10000 ? clean(raw) : null;
  if (!entry) return Response.json({ saved: false }, { status: 400 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS answers (id text PRIMARY KEY, at timestamptz NOT NULL, answers jsonb NOT NULL, wish text NOT NULL)`;
    // the page retries with the same id, so a repeat must not add a second row
    const rows = await sql`
      INSERT INTO answers (id, at, answers, wish)
      SELECT ${entry.id}, ${entry.at}::timestamptz, ${JSON.stringify(entry.answers)}::jsonb, ${entry.wish}
      WHERE (SELECT count(*) FROM answers) < ${MOST} OR EXISTS (SELECT 1 FROM answers WHERE id = ${entry.id})
      ON CONFLICT (id) DO UPDATE SET answers = excluded.answers, wish = excluded.wish
      RETURNING id`;
    return rows.length ? Response.json({ saved: true }) : Response.json({ saved: false }, { status: 429 });
  } catch (e) {
    console.error('Could not store answers:', e.message);
    return Response.json({ saved: false }, { status: 503 });
  }
}
