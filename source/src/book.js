// Booking page: choose photo or video, see free days, pick dates, write the request for WhatsApp.
import { getMonth } from './availability.js';
const $ = (s, r = document) => r.querySelector(s), MAX = 5;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, day = s => new Date(s + 'T00:00');
const say = (s, o) => day(s).toLocaleDateString('en-IN', o).replace(/,/g, ''), LONG = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, MID = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
const WHO = { photo: 'photographer', video: 'videographer', both: 'photographer and videographer' };

export function booking(on, D, { motion, gsap, jump, query }) {
  const f = $('.book'); if (!f) return;
  const grid = $('#days'), title = $('#month'), note = $('#cal-note'), list = $('#picked'), msg = $('#msg'), status = $('#status'), loose = $('#loose'), bar = $('.pickbar'), prev = $('#cal-prev'), next = $('#cal-next'), err = { dates: $('#dates-err'), name: $('#name-err') };
  const today = iso(new Date()), now = day(today), first = now.getFullYear() * 12 + now.getMonth(), LAST = first + 12; let at = first, data = null, picked = [], focus = null, turn = 0, tried = false;
  const occ = new URLSearchParams(query()).get('for'); if (occ && D.one[occ]) f.occasion.value = occ;
  const need = () => f.need.value, free = (v, n = need()) => !!v && (n === 'both' ? v.photo && v.video : v[n]), seen = {};
  const ym = () => [Math.floor(at / 12), at % 12];

  const paint = dir => {
    const had = grid.contains(document.activeElement), [y, m] = ym(), n = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7, name = new Date(y, m, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    title.textContent = name; prev.disabled = at === first; next.disabled = at === LAST; let open = 0, h = '<tr>'; const skip = at === first ? Math.floor((lead + now.getDate() - 1) / 7) * 7 - lead : 0; // hide weeks that are over
    for (let i = 0; i < (skip > 0 ? 0 : lead); i++) h += '<td></td>';
    for (let d = Math.max(1, skip + 1); d <= n; d++) {
      const k = iso(new Date(y, m, d)), v = data?.[k], past = k < today, sel = picked.includes(k), ok = !past && free(v), one = !past && !ok && need() === 'both' && v && (v.photo || v.video); if (ok) open++;
      const word = !data ? '' : past ? '' : ok ? 'Free' : one ? (v.photo ? 'Photo only' : 'Video only') : 'Booked';
      h += `<td${sel ? ' aria-selected="true"' : ''}><button type="button" tabindex="-1" data-d="${k}" class="${!data ? 'wait' : past ? 'past' : ok ? 'free' : one ? 'part' : 'gone'}" aria-pressed="${sel}"${!data || past || !(ok || one) ? ' aria-disabled="true"' : ''} aria-label="${say(k, LONG)}${past ? ', past' : word ? ', ' + word.toLowerCase() : ''}"><b>${d}</b><small aria-hidden="true">${sel ? 'Picked' : word}</small></button></td>`;
      if ((lead + d) % 7 === 0 && d < n) h += '</tr><tr>';
    }
    for (let i = (lead + n) % 7; i && i < 7; i++) h += '<td></td>';
    grid.innerHTML = h + '</tr>'; grid.setAttribute('aria-busy', !data);
    const home = $(`[data-d="${focus}"]`, grid) || $('.free', grid) || $('button:not(.past)', grid) || $('button', grid); home.tabIndex = 0; if (had) home.focus({ preventScroll: true });
    if (data) note.innerHTML = open ? `${open} ${open === 1 ? 'day' : 'days'} free for a ${WHO[need()]} in ${name}.` : `No free days for a ${WHO[need()]} in ${name}.${at < LAST ? ' <button type="button" class="link" data-go="1">See next month</button>' : ''}`;
    if (dir && motion) gsap.fromTo(grid, { rotationX: dir * -62, opacity: 0, transformPerspective: 1100, transformOrigin: dir > 0 ? '50% 0%' : '50% 100%' }, { rotationX: 0, opacity: 1, duration: .7, ease: 'expo.out', overwrite: true });
  };
  const load = async dir => {
    const n = ++turn, [y, m] = ym(); data = seen[at] || null; if (!data) note.textContent = 'Loading dates.'; paint(dir); if (data) return;
    try { const v = await getMonth(y, m); seen[y * 12 + m] = v; if (n === turn) { data = v; paint(); } }
    catch { if (n === turn) note.innerHTML = 'The dates did not load. <button type="button" class="link" data-go="0">Try again</button> or tick “My date is not fixed yet” and ask on WhatsApp.'; }
  };
  const go = (d, foc) => { const t = at + d; if (t < first || t > LAST) return; at = t; focus = foc || null; load(d); };

  const text = () => { const L = [`Hi ${D.name}, I would like to request a booking.`, '', `Occasion: ${D.one[f.occasion.value][0].toUpperCase() + D.one[f.occasion.value].slice(1)}`, `Need: ${WHO[need()][0].toUpperCase() + WHO[need()].slice(1)}`, `${picked.length > 1 ? 'Dates' : 'Date'}: ${loose.checked ? 'Not fixed yet' : picked.length ? picked.map(k => say(k, MID)).join('; ') : 'Not picked yet'}`];
    for (const [k, t] of [['place', 'Venue'], ['who', 'Name'], ['more', 'Note']]) { const v = f[k].value.trim(); if (v) L.push(`${t}: ${v}`); }
    return L.concat('', loose.checked ? 'Please tell me which dates you have free.' : `Please confirm if ${picked.length > 1 ? 'these dates are' : 'this date is'} available.`).join('\n'); };
  const check = () => { const a = !picked.length && !loose.checked, b = !f.who.value.trim(); err.dates.textContent = tried && a ? 'Pick at least one free date, or tick “My date is not fixed yet”.' : ''; err.name.textContent = tried && b ? 'Add your name so the studio knows who is asking.' : ''; f.who.setAttribute('aria-invalid', tried && b); f.who.closest('.field').classList.toggle('bad', tried && b); return a ? 'dates' : b ? 'name' : ''; };
  const write = () => {
    list.innerHTML = loose.checked ? '<li class="none">Date not fixed yet</li>' : picked.length ? picked.map(k => `<li><button type="button" data-drop="${k}" aria-label="Remove ${say(k, LONG)}">${say(k, MID)}<i aria-hidden="true"></i></button></li>`).join('') : '<li class="none">No date picked yet</li>';
    msg.textContent = text(); check(); const go = picked.length > 0 && !loose.checked; bar.hidden = !go; if (go) $('span', bar).textContent = picked.length === 1 ? say(picked[0], MID) : `${picked.length} dates picked`;
  };
  const drop = () => { const lost = picked.filter(k => { const d = day(k), v = seen[d.getFullYear() * 12 + d.getMonth()]?.[k]; return !free(v); }); picked = picked.filter(k => !lost.includes(k)); return lost; };
  const tell = t => { $('#cal-say').innerHTML = t; };

  const pick = b => { const k = b.dataset.d, v = data?.[k]; focus = k; if (!data) return;
    if (picked.includes(k)) { picked = picked.filter(x => x !== k); tell(''); }
    else if (k < today) return tell('That day has passed.');
    else if (!free(v)) { const o = need() === 'both' && (v.photo ? 'photo' : v.video ? 'video' : ''); return tell(o ? `Only a ${WHO[o]} is free on ${say(k, MID)}. <button type="button" class="link" data-need="${o}" data-day="${k}">Ask for a ${WHO[o]} only</button>` : `${say(k, MID)} is booked. Pick a day marked Free.`); }
    else if (picked.length === MAX) return tell(`You can pick up to ${MAX} days. Remove one first.`);
    else { picked = [...picked, k].sort(); loose.checked = false; tell(''); }
    paint(); $(`[data-d="${k}"]`, grid).focus({ preventScroll: true }); write();
    if (motion && picked.includes(k)) gsap.fromTo($(`[data-d="${k}"]`, grid), { rotationY: -180, transformPerspective: 600 }, { rotationY: 0, duration: .7, ease: 'expo.out', clearProps: 'transform' }); };
  on(grid, 'click', e => { const b = e.target.closest('[data-d]'); b && pick(b); });
  on(grid, 'keydown', e => { const b = e.target.closest('[data-d]'), s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!b) return;
    if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); go(e.key === 'PageUp' ? -1 : 1); $('[tabindex="0"]', grid).focus({ preventScroll: true }); return; }
    if (!s) return; e.preventDefault(); const d = day(b.dataset.d); d.setDate(d.getDate() + s); const k = iso(d), t = d.getFullYear() * 12 + d.getMonth(); if (t < first || t > LAST) return;
    if (t !== at) go(t - at, k); const n = $(`[data-d="${k}"]`, grid); $('[tabindex="0"]', grid).tabIndex = -1; n.tabIndex = 0; focus = k; n.focus({ preventScroll: true }); });
  on(prev, 'click', () => go(-1)); on(next, 'click', () => go(1));
  on(f, 'click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) { +b.dataset.go ? go(1) : load(); $('[tabindex="0"]', grid).focus({ preventScroll: true }); } if (b.dataset.need) { f.need.value = b.dataset.need; const k = b.dataset.day; tell(''); paint(); if (!picked.includes(k)) pick($(`[data-d="${k}"]`, grid) || b); write(); }
    if (b.dataset.drop) { picked = picked.filter(x => x !== b.dataset.drop); paint(); write(); list.tabIndex = -1; list.focus({ preventScroll: true }); } });
  on(f, 'input', write);
  on(f, 'change', e => { if (e.target.name === 'need') { const l = drop(); tell(l.length ? `Removed ${l.map(k => say(k, MID)).join('; ')}: no ${WHO[need()]} free.` : ''); paint(); } if (e.target === loose && loose.checked) { picked = []; tell(''); paint(); } write(); });
  on($('button', bar), 'click', () => { jump(f.who.getBoundingClientRect().top + scrollY - 180); f.who.focus({ preventScroll: true }); });
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(e => bar.classList.toggle('away', e[0].isIntersecting || e[0].boundingClientRect.top < 0)); io.observe($('.details')); }
  const link = () => `https://wa.me/${D.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text())}`;
  on(f, 'submit', e => { e.preventDefault(); tried = true; const bad = check(); if (bad) { const t = bad === 'dates' ? $('[tabindex="0"]', grid) : f.who; jump(t.getBoundingClientRect().top + scrollY - 220); t.focus({ preventScroll: true }); return; }
    window.open(link(), '_blank', 'noopener'); const s = $('#sent'); $('#sent-link').href = link(); s.hidden = false; f.hidden = true; bar.hidden = true; const h = $('h2', s); h.tabIndex = -1; h.focus({ preventScroll: true }); jump(0, true); });
  on($('#again'), 'click', () => { $('#sent').hidden = true; f.hidden = false; picked = []; tried = false; loose.checked = false; paint(); write(); jump(0, true); $('h1').tabIndex = -1; $('h1').focus({ preventScroll: true }); });
  const copy = async s => { try { await navigator.clipboard.writeText(text()); s.textContent = 'Message copied.'; } catch { s.textContent = 'Could not copy. Select the message and copy it by hand.'; } };
  on($('#copy'), 'click', () => copy(status)); on($('#copy2'), 'click', () => copy($('#sent-say')));
  load(); write();
}
