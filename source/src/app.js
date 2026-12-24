import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { relief } from './relief.js';
import { booking } from './book.js';
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse($('#data').textContent), motion = document.documentElement.classList.contains('js'), single = document.body.hasAttribute('data-one');
const urls = {}; if (single) for (const [k, v] of Object.entries(JSON.parse($('#blobs').textContent))) urls[k] = URL.createObjectURL(new Blob([Uint8Array.from(atob(v), c => c.charCodeAt(0))], { type: 'image/webp' }));
const deep = {}; if (single) for (const [k, v] of Object.entries(JSON.parse($('#depths').textContent))) deep[k] = `data:image/webp;base64,${v}`;
const depth = id => deep[id] || `depth/${id}.webp`, spot = id => (D.photos[id].at || '50% 50%').split(' ').map(n => parseFloat(n) / 100);
const big = id => urls[id] || `img/${id}.webp`, small = id => urls[id] || `img/${id}-s.webp`;
let lenis = null, off = null;
if (motion) { lenis = new Lenis({ lerp: .12 }); window.__lenis = lenis; lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const jump = (y, now) => lenis ? lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.3 }) : scrollTo(0, y);

/* ---------- where the visitor is looking: pointer on desktop, tilt on phones that allow it ---------- */
const aim = { x: 0, y: 0, tx: 0, ty: 0 };
if (motion) { addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim.tx = e.clientX / innerWidth * 2 - 1; aim.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  let b0 = null; addEventListener('deviceorientation', e => { if (e.gamma === null) return; b0 ??= e.beta; aim.tx = Math.max(-1, Math.min(1, e.gamma / 22)); aim.ty = Math.max(-1, Math.min(1, (e.beta - b0) / 22)); });
  gsap.ticker.add(() => { aim.x += (aim.tx - aim.x) * .06; aim.y += (aim.ty - aim.y) * .06; }); }
const dpr = () => Math.min(devicePixelRatio || 1, 1.75);
// lays a depth canvas over an <img>; the photo stays underneath if WebGL is missing
function lift(img, box, sig, view) { const c = document.createElement('canvas'), r = relief(c); if (!r) return; c.className = 'relief'; c.setAttribute('aria-hidden', 'true'); img.after(c); const id = img.dataset.i; let seen = true;
  const io = new IntersectionObserver(e => seen = e[0].isIntersecting); io.observe(box); const fit = () => r.size(...view.size());
  const tick = () => { if (!seen || !r.ready) return; fit(); r.draw(...view.at()); }; r.set(big(id), depth(id), spot(id)).then(ok => { if (ok && !sig.aborted) { fit(); r.draw(...view.at()); c.classList.add('on'); } }).catch(() => c.remove());
  gsap.ticker.add(tick); sig.addEventListener('abort', () => { gsap.ticker.remove(tick); io.disconnect(); r.stop(); c.remove(); }); }

/* ---------- a page ---------- */
function init() {
  const stop = new AbortController(), on = (el, ev, f, o = {}) => el?.addEventListener(ev, f, { ...o, signal: stop.signal });
  const head = $('.top'), open = $('.open'), burger = $('.burger'), menu = $('#menu');
  const tone = () => head.classList.toggle('over', !!open && menu.hidden && (motion ? ($('.shade').style.opacity === '' || +$('.shade').style.opacity > .35) && open.getBoundingClientRect().bottom > 90 : open.getBoundingClientRect().bottom > 90));
  const flip = o => { menu.hidden = !o; burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Close' : 'Menu'; lenis && (o ? lenis.stop() : lenis.start()); tone(); };
  on(burger, 'click', () => flip(menu.hidden)); on(document, 'keydown', e => { if (e.key === 'Escape' && !menu.hidden) { flip(false); burger.focus(); } });
  on(window, 'scroll', tone, { passive: true }); tone();
  $$('a[href^="#"]').forEach(a => on(a, 'click', e => { const t = $(a.hash); if (!t) return; e.preventDefault(); if (!menu.hidden) flip(false); jump(Math.round(t.getBoundingClientRect().top + scrollY - (a.hash === '#main' ? 0 : 60))); t.tabIndex = -1; t.focus({ preventScroll: true }); }));
  $$('[data-open]').forEach(b => on(b, 'click', () => viewer.open(b.dataset.set || setOf(b.dataset.open), b.dataset.open, $('img', b))));
  $$('[data-slide]').forEach(b => on(b, 'click', () => viewer.open(b.dataset.slide, D.sets[b.dataset.slide][0], null, true)));
  let ctx = null;
  if (motion) ctx = gsap.context(() => {
    if (open) {
      const wall = $('.wall'), mid = $('.t.mid'), phone = matchMedia('(max-width:760px)'), k = () => innerWidth / mid.offsetWidth * 1.002, h = $('.pin');
      const fit = () => { wall.style.setProperty('--mh', mid.offsetWidth * h.offsetHeight / innerWidth + 'px'); };
      const centre = () => { const c = mid.parentNode, w = -(mid.offsetTop + mid.offsetHeight / 2); return w; };
      fit(); ScrollTrigger.addEventListener('refreshInit', fit); stop.signal.addEventListener('abort', () => ScrollTrigger.removeEventListener('refreshInit', fit));
      const cols = $$('.col'), midCol = mid.parentNode;
      const y0 = c => c === midCol ? centre() : -c.offsetHeight / 2;
      gsap.set(cols, { yPercent: 0, y: (i, c) => y0(c) });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: tone, scrollTrigger: { trigger: open, start: 'top top', end: 'bottom bottom', scrub: .7, invalidateOnRefresh: true } });
      tl.fromTo(wall, { scale: k }, { scale: 1, duration: 1, ease: 'power2.inOut' }, 0).to('.shade', { opacity: 0, duration: .26 }, .02).to('.open h1,.lead', { opacity: 0, y: -40, duration: .16 }, .02);
      cols.forEach((c, i) => { if (c !== midCol) tl.fromTo(c, { y: () => y0(c) + (i % 2 ? 1 : -1) * innerHeight * .26 }, { y: () => y0(c) - (i % 2 ? 1 : -1) * innerHeight * .1, duration: 1.25 }, 0); });
      /* the flat wall folds into a room: side columns turn towards the visitor, hinged on their inner edge */
      const place = i => { const c = cols[i], s = i < 2 ? 1 : -1, near = cols[i < 2 ? 1 : 3], A = i === 1 || i === 3 ? 24 : 46, g = parseFloat(getComputedStyle(wall).columnGap) || 0; if (i === 1 || i === 3) return { rotationY: s * A, x: 0, z: 0 };
        const r = 24 * Math.PI / 180, w = near.offsetWidth, gap = innerWidth * .0115; return { rotationY: s * A, x: s * (w * (1 - Math.cos(r)) + gap * .2), z: (w + gap) * Math.sin(r) }; };
      cols.forEach((c, i) => { if (c === midCol || !c.offsetWidth) return; c.style.transformOrigin = i < 2 ? '100% 50%' : '0% 50%'; tl.fromTo(c, { rotationY: 0, x: 0, z: 0 }, { rotationY: () => place(i).rotationY, x: () => place(i).x, z: () => place(i).z, duration: .8, ease: 'power2.inOut' }, .3); });
      const look = { p: 0 }; tl.fromTo(look, { p: 0 }, { p: 1, duration: .7 }, .35);
      const tilt = () => { if (open.getBoundingClientRect().bottom < 0) return; gsap.set(wall, { rotationY: aim.x * 7 * look.p, rotationX: -aim.y * 4.5 * look.p }); }; gsap.ticker.add(tilt); stop.signal.addEventListener('abort', () => gsap.ticker.remove(tilt));
      const pimg = $('img', mid), t0 = gsap.ticker.time; lift(pimg, open, stop.signal, { size: () => { const s = Math.max(1, gsap.getProperty(wall, 'scaleX')), w = innerWidth * dpr(); return s > 1.5 ? [w, h.offsetHeight * dpr()] : [w * .6, h.offsetHeight * dpr() * .6]; }, at: () => { const t = Math.min(1, (gsap.ticker.time - t0) / 3.4), e = Math.pow(1 - t, 3), p = tl.progress(); return [aim.x * .022 + e * .045 - p * .03, aim.y * .014 + p * .035, 1.07 + e * .07]; } });
      tl.fromTo(midCol, { y: centre }, { y: () => centre(), duration: 1.25 }, 0);
      gsap.from('.open h1 span', { yPercent: 40, opacity: 0, duration: 1.3, stagger: .1, ease: 'expo.out', delay: .15 }); gsap.from('.lead', { opacity: 0, duration: 1, delay: .7 });
    }
    $$('.grid figure,.six li,.strip li').forEach(f => gsap.from($('img', f), { opacity: 0, duration: 1, ease: 'power2.out', clearProps: 'opacity', scrollTrigger: { trigger: f, start: 'top 96%' } }));
    /* gallery: photos rise from the floor, drift inside their frames, and lean to the pointer */
    $$('.grid figure').forEach(f => { const b = $('button', f);
      gsap.fromTo(f, { rotationX: -34, y: 110, z: -220, transformPerspective: 1100, transformOrigin: '50% 100%' }, { rotationX: 0, y: 0, z: 0, ease: 'power2.out', scrollTrigger: { trigger: f, start: 'top 108%', end: 'top 66%', scrub: .5 } });
      gsap.fromTo(b, { yPercent: -5, scale: 1.13 }, { yPercent: 5, scale: 1.13, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
      if (matchMedia('(hover:hover)').matches) { const rx = gsap.quickTo(b, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(b, 'rotationY', { duration: .6, ease: 'power3' }); gsap.set(b, { transformPerspective: 900 });
        on(f, 'pointermove', e => { const r = f.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 9); rx(-((e.clientY - r.top) / r.height - .5) * 7); }); on(f, 'pointerleave', () => { rx(0); ry(0); }); } });
    /* pick a shoot and next shoot: the photo sits deeper than its frame */
    $$('.ph .in').forEach(n => gsap.fromTo(n, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: n.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.six .ph').forEach((n, i) => gsap.fromTo(n, { rotationX: 26, y: 90, transformPerspective: 1200, transformOrigin: '50% 0%' }, { rotationX: 0, y: 0, ease: 'power2.out', scrollTrigger: { trigger: '.six ul', start: `top ${104 - i * 2}%`, end: `top ${62 - i * 3}%`, scrub: .5 } }));
    /* wedding strip: a curved row that turns as it slides */
    const strip = $('.strip'); if (strip) { const it = $$('li', strip), curve = () => { const r = strip.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const m = innerWidth / 2, x = strip.scrollLeft; it.forEach(l => { const d = Math.max(-1.2, Math.min(1.2, (l.offsetLeft + l.offsetWidth / 2 - x - m) / m)), a = Math.sign(d) * Math.max(0, Math.abs(d) - .12); const b = l.firstElementChild.style; b.transformOrigin = a > 0 ? '0% 50%' : '100% 50%'; b.transform = `perspective(1300px) rotateY(${a * 30}deg)`; $('img', l).style.translate = `${-d * 5}% 0`; $('img', l).style.scale = 1.12; }); }; on(strip, 'scroll', curve, { passive: true }); on(window, 'scroll', curve, { passive: true }); on(window, 'resize', curve); curve(); }
    /* shoot cover: real depth, moved by scroll and pointer */
    const ci = $('.cover img'); if (ci) { const box = $('.cover'), t0 = gsap.ticker.time; lift(ci, box, stop.signal, { size: () => [box.offsetWidth * dpr(), box.offsetHeight * dpr()], at: () => { const r = box.getBoundingClientRect(), p = Math.max(0, Math.min(1, 1 - r.bottom / (innerHeight + r.height * .3))), e = Math.pow(1 - Math.min(1, (gsap.ticker.time - t0) / 3), 3); return [aim.x * .022 + e * .04, aim.y * .012 + p * .07 - .015, 1.07 + p * .1 + e * .05]; } }); }
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  booking(on, D, { motion, gsap, jump, query: () => single ? location.hash.split('?')[1] || '' : location.search }); drag($('.strip'), on);
  return () => { stop.abort(); ctx?.revert(); };
}
const setOf = id => Object.keys(D.sets).find(k => k !== 'day' && D.sets[k].includes(id)) || 'day';
function drag(el, on) { if (!el) return; let x = null, s = 0, moved = false;
  on(el, 'pointerdown', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; s = el.scrollLeft; moved = false; });
  on(window, 'pointermove', e => { if (x === null) return; if (Math.abs(e.clientX - x) > 5) { moved = true; el.style.scrollSnapType = 'none'; } if (moved) el.scrollLeft = s - (e.clientX - x); });
  on(window, 'pointerup', () => { x = null; el.style.scrollSnapType = ''; }); on(el, 'click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, { capture: true }); on(el, 'dragstart', e => e.preventDefault()); }

/* ---------- viewer: enlarge, zoom, slideshow ---------- */
const viewer = (() => {
  const v = $('#view'), stage = $('.stage', v), count = $('.count', v), cap = $('.cap', v), thumbs = $('.thumbs', v), prog = $('.prog', v), B = n => $(`[data-v=${n}]`, v), HOLD = 4.5;
  let set = [], at = 0, img = null, back = null, playing = false, timer = null, z = 1, px = 0, py = 0;
  /* one depth canvas follows whichever photo is showing */
  let rc = null, rl = null, live = '', t1 = 0, amt = 0;
  const deepen = id => { if (!motion) return; if (!rl) { rc = document.createElement('canvas'); rc.className = 'relief'; rl = relief(rc); if (!rl) { rl = { none: true }; return; } rl.k = rc; } if (rl.none) return; live = ''; rc.style.opacity = 0; stage.append(rc);
    rl.set(big(id), depth(id)).then(ok => { if (ok) { live = id; t1 = gsap.ticker.time; amt = 0; } }).catch(() => { rl = { none: true }; rc.remove(); }); };
  gsap.ticker.add(() => { if (!live || !img || !v.open) return; const w = img.offsetWidth, h = img.offsetHeight, s = rc.style, moving = gsap.isTweening(img) && !playing || z > 1; if (!w) return;
    s.width = w + 'px'; s.height = h + 'px'; s.left = img.offsetLeft + 'px'; s.top = img.offsetTop + 'px'; s.transform = img.style.transform; s.clipPath = img.style.clipPath;
    amt += ((moving ? 0 : 1) - amt) * .07; s.opacity = z > 1 ? 0 : img.style.opacity || 1; rl.size(w * dpr(), h * dpr()); const t = gsap.ticker.time - t1, e = Math.min(1, t / 1.2), a = playing ? (t / (HOLD + 1) - .5) * 2 : aim.x;
    rl.draw(a * .03 * amt * e, (playing ? .5 - t / (HOLD + 1) : aim.y) * .016 * amt * e, 1 + amt * e * (playing ? .035 + t * .012 : .04)); });
  const place = () => gsap.set(img, { scale: z, x: px, y: py });
  const zoom = (n, cx, cy) => { const r = stage.getBoundingClientRect(), w = Math.max(1, Math.min(4, n)); if (cx !== undefined) { const dx = cx - r.left - r.width / 2, dy = cy - r.top - r.height / 2; px = dx - (dx - px) * w / z; py = dy - (dy - py) * w / z; } z = w; if (z === 1) px = py = 0;
    const mx = Math.max(0, (img.offsetWidth * z - r.width) / 2), my = Math.max(0, (img.offsetHeight * z - r.height) / 2); px = Math.max(-mx, Math.min(mx, px)); py = Math.max(-my, Math.min(my, py)); v.classList.toggle('zoomed', z > 1); B('zoom').textContent = z > 1 ? 'Zoom out' : 'Zoom in'; };
  const ease = () => gsap.to(img, { scale: z, x: px, y: py, duration: motion ? .45 : 0, ease: 'power3.out', overwrite: true });
  const wait = () => { timer?.kill(); gsap.set(prog, { scaleX: 0 }); if (playing) timer = gsap.fromTo(prog, { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: () => go(at + 1, 1) }); };
  function play(o) { playing = o; B('play').textContent = o ? 'Pause' : 'Play'; count.setAttribute('aria-live', o ? 'off' : 'polite'); if (o) { zoom(1); ease(); } wait(); }
  function go(i, dir = 0, from) {
    at = (i + set.length) % set.length; const id = set[at], p = D.photos[id], old = img, n = new Image(), gen = n; z = 1; px = py = 0; v.classList.remove('zoomed'); B('zoom').textContent = 'Zoom in';
    n.width = p.w; n.height = p.h; n.alt = p.alt; n.draggable = false; n.src = small(id); if (!single) { const h = new Image(); h.onload = () => { if (img === gen) n.src = h.src; }; h.src = big(id); }
    stage.append(n); img = n; deepen(id); count.textContent = `${at + 1} / ${set.length}`; cap.textContent = `${p.alt}. ${p.by}`;
    $$('button', thumbs).forEach((b, k) => k === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const t = thumbs.children[at]; t && thumbs.scrollTo({ left: t.offsetLeft - innerWidth / 2 + 28, behavior: motion ? 'smooth' : 'auto' });
    if (old) { gsap.killTweensOf(old); motion ? gsap.to(old, { opacity: 0, x: -dir * 60, duration: playing ? .9 : .4, ease: 'power2.out', onComplete: () => old.remove() }) : old.remove(); }
    if (motion && from) { const a = from.getBoundingClientRect(), r = stage.getBoundingClientRect(), f = Math.min(r.width / p.w, r.height / p.h, 1), w = p.w * f, h = p.h * f, s = Math.max(a.width / w, a.height / h), cx = (w - a.width / s) / 2, cy = (h - a.height / s) / 2;
      gsap.fromTo(n, { x: a.left + a.width / 2 - r.left - r.width / 2, y: a.top + a.height / 2 - r.top - r.height / 2, scale: s, clipPath: `inset(${cy}px ${cx}px ${cy}px ${cx}px)` }, { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px 0px 0px)', duration: .75, ease: 'expo.inOut', clearProps: 'clipPath' }); }
    else if (motion && old) { gsap.fromTo(n, { opacity: 0, x: dir * 60 }, { opacity: 1, x: 0, duration: playing ? 1 : .5, ease: 'power3.out' }); if (playing && (!rl || rl.none)) gsap.fromTo(n, { scale: 1 }, { scale: 1.035, duration: HOLD + 1, ease: 'none' }); }
    new Image().src = big(set[(at + 1) % set.length]); wait();
  }
  function open(name, id, from, auto) {
    back = document.activeElement; set = D.sets[name]; thumbs.replaceChildren(...set.map((k, i) => { const b = document.createElement('button'), m = new Image(); b.type = 'button'; b.setAttribute('aria-label', `Photo ${i + 1}: ${D.photos[k].alt}`); m.src = small(k); m.alt = ''; b.append(m); b.addEventListener('click', () => go(i, Math.sign(i - at))); return b; }));
    stage.replaceChildren(); img = null; live = ''; v.showModal(); lenis?.stop(); go(set.indexOf(id), 0, from); play(!!auto); B(auto ? 'play' : 'close').focus({ preventScroll: true });
    if (motion) gsap.fromTo([$('.v-top', v), $('.v-bot', v)], { opacity: 0 }, { opacity: 1, duration: .5, delay: from ? .4 : 0 });
  }
  $('.prev', v).addEventListener('click', () => go(at - 1, -1)); $('.next-p', v).addEventListener('click', () => go(at + 1, 1));
  B('play').addEventListener('click', () => play(!playing)); B('close').addEventListener('click', () => v.close()); B('zoom').addEventListener('click', () => { if (playing) play(false); zoom(z > 1 ? 1 : 2.2); ease(); });
  document.fullscreenEnabled ? B('full').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : v.requestFullscreen()) : B('full').hidden = true;
  document.addEventListener('fullscreenchange', () => B('full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  v.addEventListener('close', () => { playing = false; timer?.kill(); if (document.fullscreenElement) document.exitFullscreen(); stage.replaceChildren(); img = null; live = ''; lenis?.start(); back?.focus({ preventScroll: true }); });
  v.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(at + 1, 1); else if (e.key === 'ArrowLeft') go(at - 1, -1); else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); play(!playing); } else if (e.key === '+' || e.key === '=') { zoom(z * 1.5); ease(); } else if (e.key === '-') { zoom(z / 1.5); ease(); } });
  stage.addEventListener('dblclick', e => { if (playing) play(false); zoom(z > 1 ? 1 : 2.4, e.clientX, e.clientY); ease(); });
  stage.addEventListener('wheel', e => { e.preventDefault(); if (playing) play(false); zoom(z * Math.exp(-e.deltaY * .002), e.clientX, e.clientY); place(); }, { passive: false });
  const pts = new Map(); let sx = 0, sy = 0, dist = 0, last = 0, multi = false;
  v.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.target.closest('.side') || e.target.closest('.v-top,.v-bot')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); sx = e.clientX; sy = e.clientY; if (pts.size === 2) { const [a, b] = [...pts.values()]; dist = Math.hypot(a[0] - b[0], a[1] - b[1]); multi = true; if (playing) play(false); } });
  v.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(z * n / dist, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); dist = n; place(); } else if (z > 1) { px += dx; py += dy; zoom(z); place(); } else if (!multi) gsap.set(img, { x: e.clientX - sx }); });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (pts.size) return; const dx = e.clientX - sx; if (z === 1 && !multi) { if (Math.abs(dx) > 50) { go(at - Math.sign(dx), -Math.sign(dx)); swiped = Date.now(); } else if (img) gsap.to(img, { x: 0, duration: .3 }); } multi = false; };
  let swiped = 0; v.addEventListener('click', e => { if (Date.now() - swiped < 350 && e.target.closest('.side')) { e.stopPropagation(); } }, true);
  v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  return { open, v };
})();

/* ---------- pages in one file ---------- */
if (single) {
  const app = $('#app'), html = k => { const f = $(`template[data-page="${k}"]`).content.cloneNode(true); $$('img[data-i]', f).forEach(i => { i.src = urls[i.dataset.i]; }); return f; };
  const show = (k, mv) => { const swap = () => { off?.(); lenis?.start(); app.replaceChildren(html(k)); document.title = D.titles[k]; document.body.dataset.page = k; jump(0, true); scrollTo(0, 0); off = init(); };
    mv && motion && document.startViewTransition ? document.startViewTransition(swap) : swap(); };
  const now = () => { const k = location.hash.replace(/^#\//, '').split('?')[0]; return D.titles[k] ? k : 'index'; };
  let cur = now(); show(cur);
  document.addEventListener('click', e => { const a = e.target.closest('a[href*=".html"]:not([target])'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); location.hash = '#/' + a.getAttribute('href').replace('.html', ''); });
  addEventListener('hashchange', () => { if (viewer.v.open) viewer.v.close(); if (!/^#\/|^$/.test(location.hash)) return; const k = now(); show(k, true); cur = k; });
} else off = init();
