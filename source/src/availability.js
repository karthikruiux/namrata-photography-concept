// SAMPLE DATA. Swap this one function for the real calendar later:
//   export const getMonth = (y, m) => fetch(`/api/availability?month=${y}-${String(m + 1).padStart(2, '0')}`).then(r => { if (!r.ok) throw r; return r.json(); });
// It must return { "2027-02-14": { photo: true, video: false }, ... } for every day of the month.
const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const roll = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
export async function getMonth(y, m) {
  await new Promise(r => setTimeout(r, 320));
  if (/[?&]calendar=error/.test(location.href)) throw new Error('sample error');
  const full = /[?&]calendar=full/.test(location.href), out = {};
  for (let d = 1, n = new Date(y, m + 1, 0).getDate(); d <= n; d++) { const w = new Date(y, m, d).getDay(), busy = w === 0 || w === 6 ? .46 : .2, k = key(y, m, d); out[k] = { photo: !full && roll(k + 'photo') > busy, video: !full && roll(k + 'video') > busy + .06 }; }
  return out;
}
