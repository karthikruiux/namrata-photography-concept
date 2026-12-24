// content.json + photos.json -> site/ (home, one page per shoot, booking) and out/3-website-v5.html (everything in one file)
import fs from 'node:fs'; import { buildSync } from 'esbuild';
const J = f => JSON.parse(fs.readFileSync(f)), C = J('content.json'), P = J('photos.json'), O = C.shoots;
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const M = Object.fromEntries(P.map(p => [p.id, p])), of = id => P.filter(p => p.shoot === id), lead = id => of(id)[0];
const pic = (p, sizes, x = 'loading="lazy"') => `<img data-i="${p.id}" src="img/${p.id}-s.webp" srcset="img/${p.id}-s.webp ${p.sw}w, img/${p.id}.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${e(p.alt)}" style="object-position:${p.at || '50% 50%'}" ${x}>`;
const shot = (p, sizes, tag = 'figure', cls = '') => `<${tag} class="${cls}" style="--r:${(p.w / p.h).toFixed(4)}"><button type="button" data-open="${p.id}" aria-label="Enlarge: ${e(p.alt)}">${pic(p, sizes)}</button></${tag}>`;
const head = (title, desc) => `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#f7f7f5">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23131313'/%3E%3Cpath d='M10 24V8l12 16V8' fill='none' stroke='white' stroke-width='2.4'/%3E%3C/svg%3E">
<link rel="preload" href="host.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('js')</script>
</head>`;
const book = cur => `book.html${cur && cur !== 'book' ? '?for=' + cur : ''}`;
const top = cur => `<a class="skip" href="#main">Skip to content</a><p class="concept">${e(C.conceptNote)}</p>
<header class="top"><a class="name" href="index.html">${e(C.name)}</a><nav aria-label="Main">${O.map(o => `<a href="${o.file}.html"${o.id === cur ? ' aria-current="page"' : ''}>${e(o.name)}</a>`).join('')}</nav><a class="ask" href="${book(cur)}"${cur === 'book' ? ' aria-current="page"' : ''}>Check dates</a>
<button type="button" class="burger" aria-expanded="false" aria-controls="menu">Menu</button></header>
<div class="menu" id="menu" hidden>${O.map(o => `<a href="${o.file}.html"${o.id === cur ? ' aria-current="page"' : ''}>${e(o.name)}</a>`).join('')}<a href="${book(cur)}">Check dates</a></div>`;
const enquire = cur => `<section class="ask-band" aria-labelledby="enq-h"><h2 id="enq-h">Check your date</h2><div><p>${e(C.booking.band)}</p><a class="btn" href="${book(cur)}">Check dates</a></div></section>`;
const radios = (name, list, on) => `<div class="opts">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${e(t)}</span></label>`).join('')}</div>`;
const cap1 = t => t[0].toUpperCase() + t.slice(1), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const noNumber = C.whatsapp ? '' : 'Concept: the studio’s number is not added yet, so WhatsApp will ask you to choose a contact.';
const bookPage = () => `<body data-page="book">${top('book')}
<main id="main" class="shoot bookp"><section class="intro"><h1>Check your date</h1><p>${e(C.booking.line)}</p></section>
<form class="book" novalidate>
<div class="b-need"><fieldset><legend>Who do you need?</legend>${radios('need', [['photo', 'Photographer'], ['video', 'Videographer'], ['both', 'Both']], 'photo')}</fieldset>
<fieldset><legend>Occasion</legend>${radios('occasion', O.map(o => [o.id, cap1(o.one).replace(' shoot', '')]), 'wedding')}</fieldset></div>
<section class="cal" aria-labelledby="month"><div class="cal-h"><h2 id="month" aria-live="polite"></h2><div><button type="button" id="cal-prev" aria-label="Previous month"></button><button type="button" id="cal-next" aria-label="Next month"></button></div></div>
<p class="sample">${e(C.booking.sample)}</p>
<div class="cal-box"><table aria-labelledby="month"><thead><tr>${DAYS.map(d => `<th scope="col"><abbr title="${d}">${d.slice(0, 3)}</abbr></th>`).join('')}</tr></thead><tbody id="days"></tbody></table></div>
<ul class="key" aria-label="Calendar key"><li class="free">Free</li><li class="part">One of the two free</li><li class="gone">Booked</li></ul>
<p id="cal-note" role="status"></p><p id="cal-say" role="status"></p><p class="err" id="dates-err" role="alert"></p>
<label class="tick"><input type="checkbox" id="loose"><span>My date is not fixed yet</span></label></section>
<section class="details" aria-labelledby="det-h"><h2 id="det-h">Your request</h2>
<div class="d-body"><div><h3>Dates</h3><ul id="picked"></ul></div>
<div class="row"><p class="field"><label for="who">Your name</label><input id="who" name="who" type="text" maxlength="60" autocomplete="name" required aria-describedby="name-err"><small id="name-err"></small></p>
<p class="field"><label for="place">Venue or area (optional)</label><input id="place" name="place" type="text" maxlength="80" autocomplete="off"></p>
<p class="field"><label for="more">Anything else (optional)</label><input id="more" name="more" type="text" maxlength="200" autocomplete="off"></p></div>
<div class="letter"><h3>Message to the studio</h3><p id="msg"></p><div class="acts"><button class="btn" type="submit">Send booking request</button><button class="link" type="button" id="copy">Copy message</button></div>
<p class="status" id="status" role="status">Opens WhatsApp with this message. ${noNumber}</p></div></div></section>
<div class="pickbar" hidden><span></span><button type="button" class="btn">Continue</button></div></form>
<section class="sent" id="sent" hidden><h2>Press send in WhatsApp</h2><div><p>Your request is written there. It is not a confirmed booking yet. The studio replies to confirm the date.</p><div class="acts"><a class="btn" id="sent-link" target="_blank" rel="noopener" href="https://wa.me/">Open WhatsApp again</a><button type="button" class="link" id="copy2">Copy message</button><button type="button" class="link" id="again">Start another request</button></div><p class="status" id="sent-say" role="status"></p></div></section></main>${foot([])}</body>`;
const foot = ids => `<footer><p class="big">${e(C.name)}</p><dl><div><dt>Studio</dt><dd>${e(C.address || C.city + '. Address to be added')}</dd></div><div><dt>Phone</dt><dd>${e(C.phone || 'To be added')}</dd></div><div><dt>WhatsApp</dt><dd>${e(C.whatsapp || 'To be added')}</dd></div><div><dt>Map</dt><dd>${C.mapLink ? `<a href="${e(C.mapLink)}">Open in Google Maps</a>` : 'To be added'}</dd></div></dl>
${ids.length ? `<details><summary>Sample photo credits</summary><p>None of these photos are by ${e(C.name)}. They show the kind and quality of photo each page needs. Cropped and colour adjusted.</p><ul>${[...new Map(ids.map(i => [M[i].url, M[i]])).values()].map(p => `<li><a href="${e(p.url)}">${e(p.title)}</a>${p.by ? ' by ' + e(p.by) : ''}, ${e(p.licence)}</li>`).join('')}</ul></details>` : ''}</footer>`;

/* home */
const W = J('wall.json'), wall = W.columns.map((col, i) => `<div class="col c${i}">${col.map(id => `<div class="t${id === W.hero ? ' mid' : ''}" style="--r:${(M[id].w / M[id].h).toFixed(4)}">${pic(M[id], id === W.hero ? '100vw' : '(max-width:760px) 40vw, 20vw', id === W.hero ? 'fetchpriority="high"' : '')}</div>`).join('')}</div>`).join('');
const home = `<body data-page="index">${top()}
<main id="main">
<section class="open" aria-label="${e(C.name)}"><div class="pin"><div class="wall">${wall}</div><div class="shade"></div><h1>${C.name.split(' ').map(w => `<span>${e(w)}</span>`).join(' ')}</h1><p class="lead">${e(C.intro)}</p></div></section>
<section class="six" id="shoots" aria-labelledby="six-h"><h2 id="six-h">Pick a shoot</h2><ul>${O.map(o => { const p = lead(o.id); return `<li><a href="${o.file}.html"><span class="ph" style="view-transition-name:v-${o.id}"><i class="in">${pic(p, '(max-width:760px) 46vw, 46vw')}</i></span><b>${e(o.name)}</b><small>${of(o.id).length} photos</small></a></li>`; }).join('')}</ul></section>
<section class="day" aria-labelledby="day-h"><div class="day-h"><h2 id="day-h">A wedding, in order</h2><div class="day-b"><button type="button" class="link" data-slide="day">Play as slideshow</button></div></div>
<ol class="strip" tabindex="0" aria-label="Wedding photos in order, scroll sideways">${W.day.map(([id, t]) => `<li style="--r:${(M[id].w / M[id].h).toFixed(4)}"><button type="button" data-open="${id}" data-set="day" aria-label="Enlarge: ${e(M[id].alt)}">${pic(M[id], '(max-width:760px) 80vw, 50vw')}</button><b>${e(t)}</b></li>`).join('')}</ol></section>
<section class="steps" aria-labelledby="st-h"><h2 id="st-h">How it works</h2><ol>${C.steps.map(([a, b]) => `<li><h3>${e(a)}</h3><p>${e(b)}</p></li>`).join('')}</ol></section>
${enquire()}</main>${foot([...new Set([...W.columns.flat(), ...W.day.map(d => d[0]), ...O.map(o => lead(o.id).id)])])}</body>`;
/* one page per shoot */
const page = (o, i) => { const g = of(o.id), n = O[(i + 1) % O.length], q = lead(n.id); return `<body data-page="${o.file}">${top(o.id)}
<main id="main" class="shoot"><section class="intro"><h1>${e(o.name).replace(/\S+-\S+/g, w => `<span style="white-space:nowrap">${w}</span>`)}</h1><p>${e(o.line)}</p></section>
<div class="cover" style="view-transition-name:v-${o.id}"><button type="button" data-open="${g[0].id}" aria-label="Enlarge: ${e(g[0].alt)}">${pic(g[0], '100vw', 'fetchpriority="high"')}</button></div>
<section class="gal" aria-label="${e(o.name)} photos"><div class="gal-h"><p>${g.length} sample photos. Select one to enlarge it.</p><button type="button" class="btn" data-slide="${o.id}">Play slideshow</button></div><div class="grid">${g.slice(1).map(p => shot(p, '(max-width:760px) 92vw, 40vw')).join('')}</div></section>
<section class="covers"><h2>What we cover</h2><ul>${o.covers.map(c => `<li>${e(c)}</li>`).join('')}</ul></section>
${enquire(o.id)}
<a class="next" href="${n.file}.html"><span class="ph" style="view-transition-name:v-${n.id}"><i class="in">${pic(q, '100vw')}</i></span><span class="nx"><small>Next</small><b>${e(n.name)}</b></span></a></main>${foot(g.map(p => p.id).concat(q.id))}</body>`; };
const pages = { index: [`${C.name}, ${C.city}: website concept by KOVIRA Design`, C.intro, home] }; O.forEach((o, i) => pages[o.file] = [`${o.name}, ${C.name}: concept`, o.line, page(o, i)]); pages.book = [`Check your date, ${C.name}: concept`, C.booking.line, bookPage()];
const data = { name: C.name, whatsapp: C.whatsapp, one: Object.fromEntries(O.map(o => [o.id, o.one])), photos: Object.fromEntries(P.map(p => [p.id, { w: p.w, h: p.h, sw: p.sw, alt: p.alt, at: p.at, by: p.by ? `Sample photo by ${p.by}` : 'Sample photo' }])), sets: { day: W.day.map(d => d[0]), ...Object.fromEntries(O.map(o => [o.id, of(o.id).map(p => p.id)])) }, titles: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, v[0]])) };
const box = `<dialog id="view" aria-label="Photo viewer"><div class="stage"></div><button type="button" class="side prev" aria-label="Previous photo"></button><button type="button" class="side next-p" aria-label="Next photo"></button>
<div class="v-top"><p class="count" aria-live="polite"></p><button type="button" data-v="play">Play</button><button type="button" data-v="zoom">Zoom in</button><button type="button" data-v="full">Full screen</button><button type="button" data-v="close">Close</button></div>
<div class="v-bot"><p class="cap"></p><div class="thumbs"></div></div><i class="prog"></i></dialog>`;
const tail = `${box}<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
for (const [k, [t, d, b]] of Object.entries(pages)) fs.writeFileSync(`site/${k}.html`, `${head(t, d)}\n${b.replace('</body>', () => `${tail}<script src="app.js" defer></script></body>\n</html>`)}`);
buildSync({ entryPoints: ['src/app.js'], bundle: true, minify: true, format: 'iife', target: 'es2021', outfile: 'site/app.js', logLevel: 'warning' });
fs.copyFileSync('src/style.css', 'site/style.css');
/* single file: photos are stored once and handed to every page */
const b64 = f => fs.readFileSync(f).toString('base64'), css = fs.readFileSync('src/style.css', 'utf8').replace('url(host.woff2)', () => `url(data:font/woff2;base64,${b64('site/host.woff2')})`);
const strip = h => h.replace(/ src="img\/[^"]*" srcset="[^"]*" sizes="[^"]*"/g, '').replace(/^<body[^>]*>|<\/body>$/g, '');
const one = head(...pages.index).replace(/<link rel="preload"[^>]*>\n/, '').replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`) + `<body data-page="index" data-one><div id="app"></div>${Object.entries(pages).map(([k, v]) => `<template data-page="${k}">${strip(v[2])}</template>`).join('')}${tail}
<script type="application/json" id="blobs">${JSON.stringify(Object.fromEntries(P.map(p => [p.id, b64(`one/${p.id}.webp`)])))}</script><script type="application/json" id="depths">${JSON.stringify(Object.fromEntries(P.map(p => [p.id, b64(`site/depth/${p.id}.webp`)])))}</script><script>${fs.readFileSync('site/app.js', 'utf8').replace(/<\/script/g, '<\\/script')}</script></body></html>`;
fs.writeFileSync('out/3-website-v5.html', one); console.log('ok', P.length, 'photos', (one.length / 1e6).toFixed(1) + ' MB');
