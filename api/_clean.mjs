// Keeps only the fields we expect, at sensible sizes. Returns null if it isn't an answer.
const text = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';

export function clean(raw) {
  let d;
  try { d = JSON.parse(raw); } catch { return null; }
  if (!d || typeof d !== 'object' || typeof d.id !== 'string' || !/^[a-z0-9]{8,40}$/.test(d.id)) return null;
  return {
    id: d.id,
    at: new Date().toISOString(),
    answers: (Array.isArray(d.answers) ? d.answers : []).slice(0, 30)
      .map(a => ({ question: text(a?.question, 120), answer: text(a?.answer, 200) })).filter(a => a.question && a.answer),
    wish: text(d.wish, 400),
  };
}
