// Page and home section around the 3D room.
// The shop passes in `api`: products(), image(p), canSell(p), add(id, colour, qty), openCart(), toast(text), go(path)
import { Room } from './scene.js';
import { hasModel } from './models.js';
import { FLOORS, WALLS } from './materials.js';
import { OWN, GROUPS, ROOMS, FT, groupsOf, isWall, isTop, isRug, isCeiling, surface } from './pieces.js';

const KEY = 'ultra-ganesh:room-builder', $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), rs = (n) => '₹' + n.toLocaleString('en-IN'), uid = () => Math.random().toString(36).slice(2, 9);
const ico = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>', redo: '<path d="m16 5 4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3"/>', plan: '<path d="M4 4h16v16H4zM4 11h7M11 4v10M11 18v2M15 11h5"/>', cube: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>', moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>', camera: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>', reset: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', left: '<path d="M4 4v5h5M4.500 9A8 8 0 1 1 4 13"/>', right: '<path d="M20 4v5h-5M19.500 9A8 8 0 1 0 20 13"/>', copy: '<path d="M8 8h12v12H8zM16 8V4H4v12h4"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', turn: '<ellipse cx="12" cy="12" rx="9" ry="4"/><path d="m13 13.500 2.500 2.500-2.500 2.500"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
};
const here = (f) => new URL('./' + f, import.meta.url).href;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }, save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window: the room just isn't kept */ } };
const fresh = (k) => { const r = structuredClone(ROOMS[k]); r.items.forEach((i) => (i.id = uid())); delete r.name; return r; };

function catalogue(api) {
  const shop = api.products().filter((p) => hasModel(p.slug)).map((p) => ({ ...p, groups: groupsOf(p), cm: p.dimensions, dim: p.slug === 'alcove-wall-desk' ? [0.9, 0.62, 0.62] : ['width', 'height', 'depth'].map((k) => p.dimensions[k] / 100) }));
  const all = [...shop, ...OWN]; return { all, by: new Map(all.map((p) => [p.slug, p])) };
}
const picOf = (api, p, c) => (p.own ? here(`room-builder/thumbs/${p.slug}.webp`) : api.image(p, c)?.src);
const setPic = (root, api, by) => root.querySelectorAll('img[data-pic]').forEach((el) => { const [s, c] = el.dataset.pic.split('|'); el.removeAttribute('data-pic'); el.src = picOf(api, by.get(s), c) ?? ''; });
const noWebGL = (el) => el.append($('<p class="rb-none">This browser can’t show the 3D room. Try the latest version of Chrome, Safari, Edge or Firefox.</p>'));

export function mount(el, api, { home = false } = {}) { return home ? mountHome(el, api) : mountBuilder(el, api); }

/* ------------------------------------------------------------------ home section */
function mountHome(el, api) {
  const { by } = catalogue(api), pics = { living: 'jade-channel-sofa', hall: 'duobao-curio-shelf', bedroom: 'own-bed-king', dining: 'lune-barrel-dining-chair' };
  let cur = 'living', room, wait; const off = new AbortController(), o = { signal: off.signal };
  const ui = $(`<div class="rb-home wrap">
    <div class="rb-home-text"><h2 class="h-lg">Build your room before you buy</h2><p>Every piece is drawn to its real size. Move it, turn it, change the colour, then add the whole room to your cart.</p>
      <ul>${Object.entries(pics).map(([k, s]) => `<li><button type="button" data-room="${k}" aria-pressed="${k === cur}"><span>${ROOMS[k].name}</span><img alt="" data-pic="${s}" /></button></li>`).join('')}</ul>
      <button type="button" class="rb-btn rb-solid" data-go>Build a room</button></div>
    <div class="rb-home-stage"><img class="rb-poster" src="${here('room-builder/thumbs/poster.webp')}" alt="A furnished living room seen from above, drawn in 3D" /></div></div>`);
  el.append(ui); setPic(ui, api, by); const stage = ui.querySelector('.rb-home-stage'), rooms = Object.fromEntries(Object.keys(pics).map((k) => [k, fresh(k)]));
  const go = ui.querySelector('[data-go]'), show = (k) => { if (k === cur) return; cur = k; ui.querySelectorAll('[data-room]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.room === k)); room?.sync(rooms[k], { drop: true }); };
  ui.addEventListener('click', (e) => { const b = e.target.closest('[data-room]'); if (b) show(b.dataset.room); }, o);
  if (matchMedia('(hover: hover)').matches) ui.querySelectorAll('[data-room]').forEach((b) => { b.addEventListener('pointerenter', () => { clearTimeout(wait); wait = setTimeout(() => show(b.dataset.room), 140); }, o); b.addEventListener('pointerleave', () => clearTimeout(wait), o); });
  go.addEventListener('click', () => { const s = load(); s.cur = cur; save(s); api.go('/room-builder'); }, o);
  // Start the 3D only when someone scrolls near it
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); try { room = new Room(stage, { mini: true, dims: (s) => by.get(s) }); room.sync(rooms[cur]); room.idle = !matchMedia('(prefers-reduced-motion: reduce)').matches; stage.classList.add('is-live'); } catch (err) { console.warn(err); } }, { rootMargin: '300px' });
  io.observe(stage);
  return { destroy() { io.disconnect(); off.abort(); clearTimeout(wait); room?.destroy(); ui.remove(); } };
}

/* ------------------------------------------------------------------ the builder */
function mountBuilder(el, api) {
  const { all, by } = catalogue(api), kept = load(), off = new AbortController(), o = { signal: off.signal };
  const valid = (r) => r && Array.isArray(r.items) && r.w > 0 && r.d > 0 && { ...r, items: r.items.filter((i) => by.has(i.slug)) };
  const rooms = {}; for (const k in ROOMS) rooms[k] = valid(kept.rooms?.[k]) || null;
  let cur = ROOMS[kept.cur] ? kept.cur : 'living', S = rooms[cur] ??= fresh(cur), sel = null, tab = 'pieces', group = 'all', q = '', past = [], next = [], room, evening = false, plan = false;
  document.body.classList.add('rb-open');

  const tool = (act, icon, label, extra = '') => `<button type="button" class="rb-tool" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${ico(I[icon])}</button>`;
  const ui = $(`<section class="rb" data-light="day"><h1 class="rb-sr">Build a room</h1>
    <div class="rb-stage" data-lenis-prevent>
      <div class="rb-view" tabindex="0" role="application" aria-label="Your room in 3D. Choose a piece from the Your room list, then use the arrow keys to move it, R to turn it and Delete to remove it."></div>
      <div class="rb-top"><div class="rb-rooms" role="group" aria-label="Room">${Object.entries(ROOMS).map(([k, r]) => `<button type="button" data-room="${k}">${r.name}</button>`).join('')}</div>
        <button type="button" class="rb-btn rb-solid rb-save" data-act="picture">${ico(I.camera, 18)}<span>Save picture</span></button></div>
      <div class="rb-rail">${tool('plan', 'plan', 'View from above', 'aria-pressed="false"')}${tool('evening', 'moon', 'Evening, lamps on', 'aria-pressed="false"')}${tool('home', 'reset', 'Reset the view')}</div>
      <button type="button" class="rb-360" data-act="spin" aria-label="Turn the room all the way round">${ico(I.turn)}<span>360°</span></button>
      <div class="rb-hint" role="status"></div>
      <div class="rb-bar rb-undo">${tool('undo', 'undo', 'Undo')}${tool('redo', 'redo', 'Redo')}</div>
      <div class="rb-bar rb-zoom">${tool('out', 'minus', 'Zoom out')}<span>100%</span>${tool('in', 'plus', 'Zoom in')}</div>
      <div class="rb-sel" hidden></div>
    </div>
    <aside class="rb-panel"><div class="rb-tabs" role="tablist" aria-label="Room builder">${[['pieces', 'Furniture'], ['room', 'Walls and floor'], ['list', 'Your room']].map(([k, n]) => `<button type="button" role="tab" id="rb-t-${k}" aria-controls="rb-body" data-tab="${k}">${n}</button>`).join('')}</div>
      <div class="rb-body" id="rb-body" role="tabpanel" data-lenis-prevent></div><div class="rb-foot"></div></aside></section>`);
  el.append(ui); const g = (s) => ui.querySelector(s), view = g('.rb-view'), body = g('.rb-body'), foot = g('.rb-foot'), selBox = g('.rb-sel'), hint = g('.rb-hint'), pill = g('.rb-360');

  const item = () => S.items.find((i) => i.id === sel), nameOf = (i) => by.get(i.slug).name, colourOf = (i) => { const p = by.get(i.slug); return p.colours.find((c) => c.id === i.c) ?? p.colours[0]; };
  const keep = () => { rooms[cur] = S; save({ cur, rooms }); };
  let before = JSON.stringify(S); // the room as it was at the last finished change
  const commit = (opt) => { const now = JSON.stringify(S); if (now !== before) { past.push(before); if (past.length > 60) past.shift(); next = []; before = now; } keep(); draw(opt); };
  const draw = (opt) => { room?.sync(S, opt); if (sel && !item()) sel = null; room?.select(sel); chrome(); };
  const travel = (from, to) => { if (!from.length) return; to.push(before); before = from.pop(); S = JSON.parse(before); keep(); draw(); };

  /* ---- panel ---- */
  const card = (p) => `<li class="rb-card" draggable="true" data-slug="${p.slug}"><div class="rb-pic"><img alt="" loading="lazy" draggable="false" data-pic="${p.slug}" /></div>
      <h3>${esc(p.name)}</h3><p>${esc(p.kind)}</p><p class="rb-price">${p.own ? '<span>For planning only</span>' : rs(p.price)}</p><button type="button" data-add="${p.slug}" aria-label="Add ${esc(p.name)} to the room">${ico(I.plus, 18)}</button></li>`;
  const found = () => { const t = q.trim().toLowerCase().split(/\s+/).filter(Boolean); return all.filter((p) => (group === 'all' || p.groups.includes(group)) && t.every((w) => `${p.name} ${p.kind} ${p.groups.join(' ')} ${(p.materials ?? []).join(' ')} ${p.colours.map((c) => c.name).join(' ')}`.toLowerCase().includes(w.length > 3 ? w.replace(/s$/, '') : w))); };
  const cards = () => { const f = found(), a = f.filter((p) => !p.own), b = f.filter((p) => p.own), ul = (l) => `<ul class="rb-cards">${l.map(card).join('')}</ul>`;
    g('.rb-results').innerHTML = f.length ? (a.length ? ul(a) : '') + (b.length ? `<div class="rb-own"><h2>For planning only</h2><p>We don’t sell these. Use them to stand in for things you already have.</p></div>${ul(b)}` : '') : `<p class="rb-empty">Nothing matches “${esc(q)}”. Try a type of furniture, such as sofa or lamp.</p>`; setPic(g('.rb-results'), api, by); };
  const lines = () => { const m = new Map(); for (const i of S.items) { const k = i.slug + '|' + colourOf(i).id; m.has(k) || m.set(k, { p: by.get(i.slug), c: colourOf(i), ids: [] }); m.get(k).ids.push(i.id); } return [...m.values()]; };
  const ft = (m) => Math.round(m / FT);
  const panel = () => {
    ui.querySelectorAll('[data-tab]').forEach((b) => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); body.setAttribute('aria-labelledby', 'rb-t-' + tab);
    if (tab === 'pieces') { body.innerHTML = `<div class="rb-find"><label class="rb-search">${ico(I.search)}<span class="rb-sr">Search furniture</span><input type="search" placeholder="Search furniture" value="${esc(q)}" /></label><div class="rb-groups" role="group" aria-label="Type of furniture">${GROUPS.map(([k, n]) => `<button type="button" data-group="${k}" aria-pressed="${k === group}">${n}</button>`).join('')}</div></div><div class="rb-results"></div>`; cards(); }
    else if (tab === 'room') {
      const size = (k, n) => `<label class="rb-size"><span>${n}</span><output>${ft(S[k])} ft <small>${S[k].toFixed(1)} m</small></output><input type="range" min="8" max="26" step="1" value="${ft(S[k])}" data-size="${k}" /></label>`, chips = (k, l) => `<div class="rb-chips">${l.map((x) => `<button type="button" data-${k}="${x.id}" aria-pressed="${S[k] === x.id}"><i style="background:${x.hex ?? x.chip}"></i>${x.name}</button>`).join('')}</div>`;
      body.innerHTML = `<div class="rb-form"><h2>Room size</h2>${size('w', 'Width')}${size('d', 'Length')}<h2>Wall colour</h2>${chips('wall', WALLS)}<h2>Floor</h2>${chips('floor', FLOORS)}<h2>Start over</h2><p>${cur === 'empty' ? 'Take everything out of this room.' : `Put the ${ROOMS[cur].name.toLowerCase()} back to how it first looked.`}</p><button type="button" class="rb-btn" data-act="again">${cur === 'empty' ? 'Clear the room' : 'Reset this room'}</button></div>`;
    } else list();
  };
  const list = () => { const L = lines(), row = ({ p, c, ids }) => `<li><img alt="" data-pic="${p.slug}|${c.id}" /><div><button type="button" class="rb-name" data-pick="${ids.join(' ')}">${esc(p.name)}${ids.length > 1 ? ` × ${ids.length}` : ''}</button><p>${[c.name, p.own ? '' : rs(p.price * ids.length)].filter(Boolean).map(esc).join(', ')}</p>${!p.own && !api.canSell(p) ? '<p class="rb-warn">Out of stock</p>' : ''}</div><button type="button" class="rb-tool" data-drop="${ids.at(-1)}" aria-label="Remove one ${esc(p.name)}" title="Remove">${ico(I.close, 16)}</button></li>`, a = L.filter((l) => !l.p.own), b = L.filter((l) => l.p.own);
    body.innerHTML = L.length ? `<div class="rb-list">${a.length ? `<ul>${a.map(row).join('')}</ul>` : ''}${b.length ? `<h2>For planning only</h2><ul>${b.map(row).join('')}</ul>` : ''}</div>` : '<p class="rb-empty">This room is empty. Open Furniture and add the first piece.</p>'; setPic(body, api, by); };

  /* ---- everything around the room that depends on its contents ---- */
  const chrome = () => {
    ui.querySelectorAll('[data-room]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.room === cur)); g('[data-act=undo]').disabled = !past.length; g('[data-act=redo]').disabled = !next.length;
    if (tab === 'list') list(); if (tab === 'room') body.querySelectorAll('[data-wall],[data-floor]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.wall ?? b.dataset.floor) === S[b.dataset.wall ? 'wall' : 'floor']));
    g('#rb-t-list').textContent = S.items.length ? `Your room (${S.items.length})` : 'Your room';
    const L = lines().filter((l) => !l.p.own), ok = L.filter((l) => api.canSell(l.p)), n = ok.reduce((t, l) => t + l.ids.length, 0), out = L.filter((l) => !api.canSell(l.p));
    foot.innerHTML = `<p><span>${n ? `${n} ${n === 1 ? 'piece' : 'pieces'} to buy` : 'Nothing to buy yet'}</span><strong>${rs(ok.reduce((t, l) => t + l.p.price * l.ids.length, 0))}</strong></p>${out.length ? `<p class="rb-warn">${esc(out.map((l) => l.p.name).join(', '))} ${out.length > 1 ? 'are' : 'is'} out of stock and not counted.</p>` : ''}<button type="button" class="rb-btn rb-solid" data-act="buy" ${n ? '' : 'disabled'}>Add room to cart</button>`;
    selected(); clash();
  };
  const selected = () => { const i = item(); selBox.hidden = !i; ui.classList.toggle('has-sel', !!i); if (!i) return; const p = by.get(i.slug), c = colourOf(i), d = room?.nodes.get(i.id)?.size, f = document.activeElement?.closest?.('.rb-sel') && document.activeElement.dataset;
    selBox.innerHTML = `<div class="rb-sel-text"><p class="rb-sel-name">${p.own ? esc(p.name) : `<a href="#products--${p.slug}">${esc(p.name)}</a>`}</p><p>${p.own ? 'For planning only' : rs(p.price)}${d && !isRug(i.slug) ? `<span>${[d[0], d[2], d[1]].map((x) => Math.round(x * 100)).join(' × ')} cm</span>` : ''}</p></div>
      ${p.colours.length > 1 ? `<div class="rb-dots" role="group" aria-label="Colour">${p.colours.map((x) => `<button type="button" data-colour="${x.id}" aria-label="${esc(x.name)}" title="${esc(x.name)}" aria-pressed="${x.id === c.id}"><i style="background:${x.hex}"></i></button>`).join('')}</div>` : ''}
      <div class="rb-sel-tools">${i.wall ? '' : tool('left', 'left', 'Turn left') + tool('right', 'right', 'Turn right')}${tool('copy', 'copy', 'Add another')}${tool('remove', 'bin', 'Remove')}</div>`;
    if (f) (f.act ? selBox.querySelector(`[data-act="${f.act}"]`) : f.colour ? selBox.querySelector(`[data-colour="${f.colour}"]`) : null)?.focus(); };
  const clash = () => { const c = room?.clashes() ?? [], m = c.find((x) => x.some((i) => i.id === sel)) ?? c[0]; hint.classList.toggle('is-bad', !!m); const t = m ? (m.some((i) => i.id === sel) ? `Overlaps ${nameOf(m.find((i) => i.id !== sel))}` : `${nameOf(m[0])} and ${nameOf(m[1])} overlap`) : S.items.length ? '' : 'Pick a piece of furniture to start.'; if (hint.textContent !== t) hint.textContent = t; };

  /* ---- changes ---- */
  const add = (slug, at) => { const p = by.get(slug); let i = { id: uid(), slug, c: p.colours[0].id, x: 0, z: 0, r: 0 }; if (S.items.length > 59) return api.toast('This room has 60 pieces, which is the most it can hold.');
    i = at ? { ...i, ...at } : room ? room.findSpot(i) : i; if (at) { S.items.push(i); room.sync(S, { drop: i.id }); room.clampItem(i); room.snap(i); } else S.items.push(i); if (isTop(slug) && !i.wall && !room?.under(i)) room?.clampItem(i); sel = i.id; commit({ drop: i.id }); };
  const remove = (id) => { S.items = S.items.filter((i) => i.id !== id); if (sel === id) sel = null; commit(); };
  const turn = (by) => { const i = item(); if (!i || i.wall) return; const ride = room.riders(i), a = by * Math.PI / 180; i.r = ((i.r + by) % 360 + 360) % 360; for (const r of ride) { const x = r.x - i.x, z = r.z - i.z; r.x = i.x + x * Math.cos(a) + z * Math.sin(a); r.z = i.z - x * Math.sin(a) + z * Math.cos(a); r.r += by; } const [x, z] = [i.x, i.z]; room.clampItem(i); for (const r of ride) { r.x += i.x - x; r.z += i.z - z; } commit(); };
  const nudge = (dx, dz) => { const i = item(); if (!i) return; if (i.wall) { i.u += dx * (i.wall === 'e' ? 1 : i.wall === 'w' ? -1 : 1); i.y -= dz; room.clampItem(i); } else { const a = Math.round((room.az * 180 / Math.PI - (plan ? 0 : 45)) / 90) * Math.PI / 2, x = dx * Math.cos(a) + dz * Math.sin(a), z = -dx * Math.sin(a) + dz * Math.cos(a), ride = room.riders(i), [ox, oz] = [i.x, i.z]; i.x += x; i.z += z; room.clampItem(i); ride.forEach((r) => { r.x += i.x - ox; r.z += i.z - oz; }); } commit(); };
  const enter = (k) => { keep(); cur = k; S = rooms[k] ??= fresh(k); sel = null; past = []; next = []; before = JSON.stringify(S); keep(); room?.home(); draw({ drop: true }); if (tab === 'room') panel(); };
  const acts = {
    undo: () => travel(past, next), redo: () => travel(next, past), left: () => turn(-45), right: () => turn(45), remove: () => remove(sel), home: () => room?.home(), spin: () => room?.fullTurn(), in: () => room?.setZoom(room.to.zoom * 1.25), out: () => room?.setZoom(room.to.zoom / 1.25),
    copy: () => { const i = item(); S.items.push({ ...room.findSpot({ ...i, id: uid() }) }); const n = S.items.at(-1); if (!n.wall && !isWall(n.slug) && !['n', 'w'].includes(n.wall)) n.r = isTop(n.slug) ? n.r : i.r; room.sync(S, { drop: n.id }); room.clampItem(n); sel = n.id; commit({ drop: n.id }); },
    plan: () => { plan = !plan; room?.setPlan(plan); g('[data-act=plan]').setAttribute('aria-pressed', plan); }, evening: () => { evening = !evening; room?.setEvening(evening); ui.dataset.light = evening ? 'evening' : 'day'; g('[data-act=evening]').setAttribute('aria-pressed', evening); room?.outline(); },
    again: () => { S = fresh(cur); sel = null; commit({ drop: true }); panel(); api.toast('Room reset. Use undo to get your version back.'); },
    picture: async () => { if (!room) return; const b = await room.picture(evening ? '#1d1f1a' : '#f1ebe1'), a = document.createElement('a');
      if (window.self !== window.top) { // inside another page, where downloads are blocked: show the picture to be saved by hand
        const u = URL.createObjectURL(b), box = $(`<dialog class="rb-shot"><img src="${u}" alt="Your room" /><p>Right-click or press and hold the picture to save it.</p><button type="button" class="rb-btn">Close</button></dialog>`);
        ui.append(box); box.showModal(); box.addEventListener('close', () => { URL.revokeObjectURL(u); box.remove(); }); box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('button')) { e.stopPropagation(); box.close(); } }); return; }
      a.href = URL.createObjectURL(b); a.download = `ultra-ganesh-${ROOMS[cur].name.toLowerCase().replace(/ /g, '-')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); api.toast('Picture saved.'); },
    buy: () => { let full = 0; for (const l of lines()) if (!l.p.own && api.canSell(l.p)) { const got = api.add(l.p, l.c.id, l.ids.length); if (got < l.ids.length) full++; } if (full) api.toast('Some pieces are limited in stock, so fewer were added.'); api.openCart(); },
  };

  /* ---- listening ---- */
  ui.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.act) acts[d.act](); else if (d.room) d.room !== cur && enter(d.room); else if (d.tab) { tab = d.tab; panel(); body.scrollTop = 0; } else if (d.group) { group = d.group; ui.querySelectorAll('[data-group]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.group === group)); cards(); body.scrollTop = 0; } else if (d.add) add(d.add);
    else if (d.colour) { item().c = d.colour; commit(); } else if (d.wall) { S.wall = d.wall; commit(); } else if (d.floor) { S.floor = d.floor; commit(); } else if (d.drop) remove(d.drop); else if (d.pick) { const ids = d.pick.split(' '); sel = ids[(ids.indexOf(sel) + 1) % ids.length]; room?.select(sel); selected(); clash(); if (matchMedia('(max-width: 899px)').matches === false) view.focus({ preventScroll: true }); } }, o);
  ui.addEventListener('input', (e) => { const t = e.target; if (t.type === 'search') { q = t.value; cards(); } else if (t.dataset.size) { S[t.dataset.size] = t.value * FT; t.previousElementSibling.innerHTML = `${t.value} ft <small>${(t.value * FT).toFixed(1)} m</small>`; S.items.forEach((i) => room?.nodes.has(i.id) && (room.state = S) && room.clampItem(i)); room?.sync(S); } }, o);
  ui.addEventListener('change', (e) => e.target.dataset.size && commit(), o);
  g('.rb-tabs').addEventListener('keydown', (e) => { const t = ['pieces', 'room', 'list'], s = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (s) { tab = t[(t.indexOf(tab) + s) % 3]; panel(); g('#rb-t-' + tab).focus(); } }, o);
  addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; const k = e.key;
    if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? acts.redo() : acts.undo(); } if (e.metaKey || e.ctrlKey || e.altKey || !sel) return; const inView = e.target === view || e.target === document.body || e.target.id === 'main';
    const m = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[k]; if (m && inView) { e.preventDefault(); nudge(...m); } else if (k.toLowerCase() === 'r') turn(e.shiftKey ? -45 : 45); else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); remove(sel); } else if (k === 'Escape') { sel = null; draw(); } }, o);
  // Drag a card straight into the room
  let held = null; ui.addEventListener('dragstart', (e) => { held = e.target.closest?.('[data-slug]')?.dataset.slug; if (held) { e.dataTransfer.setData('text/plain', held); e.dataTransfer.effectAllowed = 'copy'; } }, o);
  g('.rb-stage').addEventListener('dragover', (e) => { if (held) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }, o);
  g('.rb-stage').addEventListener('drop', (e) => { if (!held || !room) return; e.preventDefault(); const s = held; held = null; if (isWall(s)) { const p = room.wallPoint(e); add(s, { wall: p.wall, u: p.u, y: p.y - .4 }); } else { const p = room.floorPoint(e); p && add(s, { x: p.x, z: p.z }); } }, o);
  addEventListener('dragend', () => (held = null), o);
  // The 360 button can be dragged as well as pressed
  { let x = null, far = 0; pill.addEventListener('pointerdown', (e) => { x = e.clientX; far = 0; pill.setPointerCapture(e.pointerId); }, o); pill.addEventListener('pointermove', (e) => { if (x === null || !room) return; far += Math.abs(e.clientX - x); room.spin = 0; room.to.az -= (e.clientX - x) * .012; x = e.clientX; room.wake(); }, o); pill.addEventListener('pointerup', () => { x = null; }, o); pill.addEventListener('pointercancel', () => { x = null; }, o); pill.addEventListener('click', (e) => { if (far > 6) { e.stopPropagation(); far = 0; } }, o); }

  try {
    room = new Room(view, { dims: (s) => by.get(s), on: {
      pick: (id) => { sel = id; room.select(id); selected(); clash(); }, grab: (i) => { sel = i.id; room.select(i.id); selected(); }, moving: clash, dropped: () => commit(), zoom: (z) => { g('.rb-zoom span').textContent = Math.round(z * 100) + '%'; },
      frame: () => { const [x, y] = room.ringSpot(); pill.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -50%)`; g('.rb-zoom span').textContent = Math.round(room.to.zoom * 100) + '%'; pill.style.visibility = plan || y > view.clientHeight - 20 ? 'hidden' : ''; } } });
  } catch (err) { console.warn(err); noWebGL(view); }
  panel(); draw();
  return { destroy() { keep(); off.abort(); room?.destroy(); ui.remove(); document.body.classList.remove('rb-open'); }, get room() { return room; } };
}
