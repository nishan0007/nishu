// The 3D room: drawing, looking around, and moving furniture. Knows nothing about the page around it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { model } from './models.js';
import { M, FLOORS, WALLS, floorMat } from './materials.js';
import { CEILING, hang, isWall, isTop, isRug, isCeiling, surface, mayOverlap, hugsWall } from './pieces.js';

const D = Math.PI / 180, clamp = THREE.MathUtils.clamp, T = 0.1, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// n: into the room. a: direction along the wall. turn: how a piece faces when its back is to the wall
const SIDES = { n: { n: [0, 1], a: [1, 0], turn: 0 }, w: { n: [1, 0], a: [0, 1], turn: 90 }, s: { n: [0, -1], a: [1, 0], turn: 180 }, e: { n: [-1, 0], a: [0, 1], turn: 270 } };

export class Room {
  constructor(host, { mini = false, dims, on = {} }) {
    Object.assign(this, { host, mini, dims, on, az: 45 * D, el: 27 * D, zoom: 1, pan: v3(0, 0, 0), nodes: new Map(), anims: new Set(), selected: null, evening: false, plan: false });
    this.to = { az: this.az, el: this.el, zoom: 1 };
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; host.prepend(r.domElement);
    const s = this.s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(15, 1, 1, 120);
    this.sun = new THREE.DirectionalLight('#ffedd2', 2); this.sun.castShadow = true; this.sun.shadow.mapSize.setScalar(mini || matchMedia('(pointer: coarse)').matches ? 1024 : 2048); this.sun.shadow.bias = -0.0005; this.sun.shadow.normalBias = 0.025; this.sun.shadow.radius = 5;
    this.fill = new THREE.HemisphereLight('#fff4e2', '#dcb98f', 0.5); s.add(this.sun, this.sun.target, this.fill); this.shell = new THREE.Group(); this.things = new THREE.Group(); s.add(this.shell, this.things);
    this.lamps = Array.from({ length: 4 }, () => { const l = new THREE.PointLight('#ffc98f', 0, 7, 1.7); s.add(l); return l; });
    this.mark = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#b08d57', depthTest: false, transparent: true })); this.mark.renderOrder = 9; this.mark.visible = false; s.add(this.mark);
    this.ray = new THREE.Raycaster(); this.setEvening(false); this.listen();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); }); this.io.observe(host);
  }
  destroy() { this.dead = true; this.ro.disconnect(); this.io.disconnect(); this.off.abort(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }

  // ---- drawing only when something changed ----
  wake(shadows) { if (shadows) this.r.shadowMap.needsUpdate = true; if (!this.tick && !this.dead) { this.last = performance.now(); this.tick = requestAnimationFrame((t) => this.frame(t)); } }
  frame(t) {
    this.tick = 0; if (this.dead || this.seen === false) return; const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t; let busy = false;
    const k = calm() ? 1 : 1 - Math.exp(-dt * 11);
    if (this.spin) { this.to.az += Math.min(this.spin, dt * 1.5); this.spin = Math.max(0, this.spin - dt * 1.5); busy = true; }
    if (this.idle) { this.to.az = (45 + Math.sin((this.clock = (this.clock ?? 0) + dt) * 0.35) * 14) * D; busy = true; }
    for (const p of ['az', 'el', 'zoom']) { const d = this.to[p] - this[p]; if (Math.abs(d) > 1e-4) { this[p] += d * k; busy = true; } else this[p] = this.to[p]; }
    for (const a of this.anims) { a.t += dt; if (a.f(a.t)) this.anims.delete(a); busy = true; this.r.shadowMap.needsUpdate = true; }
    this.place(); this.r.render(this.s, this.cam); this.on.frame?.(); if (busy) this.wake();
  }
  resize() { const { clientWidth: w, clientHeight: h } = this.host; if (!w || !h) return; this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.setSize(w, h); this.cam.aspect = w / h; this.wake(true); }
  place() {
    const { w, d } = this.state ?? { w: 4, d: 4 }, R = Math.hypot(w, d) / 2 + 0.25, tan = Math.tan(this.cam.fov * D / 2), pad = this.mini ? [1.27, 1.16] : [this.cam.aspect < 1 ? 1.0 : 1.2, 1.24];
    const tall = R * Math.sin(this.el) + CEILING / 2 * Math.cos(this.el), dist = Math.max(tall * pad[1] / tan, R * pad[0] / (tan * this.cam.aspect)) / this.zoom + (this.mini ? 1 : R * .5);
    const c = v3(0, this.plan ? 0 : CEILING * 0.36, 0).add(this.pan);
    this.cam.position.set(Math.sin(this.az) * Math.cos(this.el), Math.sin(this.el), Math.cos(this.az) * Math.cos(this.el)).multiplyScalar(dist).add(c); this.cam.lookAt(c); this.cam.updateMatrixWorld();
    for (const [k, m] of Object.entries(this.walls ?? {})) { const { n } = SIDES[k], half = n[0] ? w / 2 : d / 2; m.visible = this.plan || this.cam.position.x * n[0] + this.cam.position.z * n[1] > -half + 0.02; }
    for (const o of this.nodes.values()) if (o.it.wall) o.g.visible = this.walls[o.it.wall].visible;
    this.mark.visible = !!this.selected && this.nodes.get(this.selected)?.g.visible !== false;
  }

  // ---- the shell: floor, walls ----
  build({ w, d, wall, floor }) {
    this.shell.traverse((o) => o.geometry?.dispose()); this.shell.clear(); this.walls = {};
    const f = FLOORS.find((x) => x.id === floor) ?? FLOORS[0], hex = (WALLS.find((x) => x.id === wall) ?? WALLS[0]).hex, trim = M.matte('#f4efe6'), paint = M.matte(hex), edge = M.matte(f.edge);
    const add = (p, sx, sy, sz, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m; };
    const slab = add(this.shell, w + T * 2, 0.16, d + T * 2, [edge, edge, floorMat(f.id), edge, edge, edge], 0, -0.08, 0), uv = slab.geometry.attributes.uv; slab.userData.floor = true;
    for (let i = 8; i < 12; i++) uv.setXY(i, uv.getX(i) * (w + T * 2), uv.getY(i) * (d + T * 2));
    for (const [k, { n, a, turn }] of Object.entries(SIDES)) {
      const g = new THREE.Group(), len = a[0] ? w + T * 2 : d, half = a[0] ? d / 2 : w / 2; g.position.set(-n[0] * half, 0, -n[1] * half); g.rotation.y = turn * D;
      add(g, len, CEILING, T, [trim, trim, trim, trim, paint, trim], 0, CEILING / 2, -T / 2); add(g, a[0] ? w : d, 0.09, 0.014, trim, 0, 0.045, 0.007); this.walls[k] = g; this.shell.add(g);
    }
    const R = Math.hypot(w, d) / 2 + 0.55, ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 160 }, (_, i) => v3(Math.cos(i / 80 * Math.PI) * R, -0.16, Math.sin(i / 80 * Math.PI) * R))), new THREE.LineBasicMaterial({ color: '#b08d57', transparent: true, opacity: 0.65 }));
    this.ringR = R; if (!this.mini) this.shell.add(ring);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry((w + 1.6) * 1.05, (d + 1.6) * 1.05), new THREE.MeshBasicMaterial({ map: blot(), transparent: true, depthWrite: false, opacity: 0.55 })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, -0.17, 0); this.shell.add(sh);
    const q = Math.hypot(w, d) / 2 + 0.4; this.sun.position.set(q * .55, 8, q * 1.15); Object.assign(this.sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 18 }); this.sun.shadow.camera.updateProjectionMatrix();
  }

  // ---- furniture ----
  sizeOf(it) { return this.nodes.get(it.id)?.size ?? this.make(it).userData.size; }
  make(it) { const p = this.dims(it.slug); return model(it.slug, p.colours.find((c) => c.id === it.c) ?? p.colours[0], p.dim); }
  sync(state, { drop } = {}) {
    const shell = [state.w, state.d, state.wall, state.floor].join(); if (shell !== this.shellKey) { this.shellKey = shell; this.build(state); }
    this.state = state; const keep = new Set(state.items.map((i) => i.id));
    for (const [id, o] of this.nodes) if (!keep.has(id)) { this.things.remove(o.g); this.nodes.delete(id); }
    let n = 0;
    for (const it of state.items) {
      let o = this.nodes.get(it.id);
      if (!o || o.key !== it.slug + it.c) {
        if (o) this.things.remove(o.g); const fresh = !o, g = this.make(it); o = { g, key: it.slug + it.c, size: g.userData.size, lights: g.userData.lights };
        if (!isWall(it.slug) && !isCeiling(it.slug) && !isTop(it.slug) && !isRug(it.slug)) { const c = new THREE.Mesh(new THREE.PlaneGeometry(o.size[0] * 1.22, o.size[2] * 1.22), new THREE.MeshBasicMaterial({ map: blot(), transparent: true, depthWrite: false, opacity: 0.5 })); c.rotation.x = -Math.PI / 2; c.position.y = 0.018; c.raycast = () => {}; g.add(c); }
        g.traverse((m) => (m.userData.id = it.id)); this.nodes.set(it.id, o); this.things.add(g);
        if (fresh && !calm() && (drop === true || drop === it.id)) { const wait = drop === true ? n++ * 0.045 : 0; g.scale.setScalar(0.001); this.anims.add({ t: -wait, f: (t) => { if (t < 0) return; const u = Math.min(1, t / 0.42), e = 1 - (1 - u) ** 3; g.scale.setScalar(Math.max(0.001, e)); o.lift = (1 - e) * 0.35; this.settle(o); return u === 1; } }); }
      }
      o.it = it; this.settle(o);
    }
    this.light(); this.outline(); this.wake(true);
  }
  settle(o) { const it = o.it, { w, d } = this.state, lift = o.lift ?? 0;
    if (it.wall) { const { n, a, turn } = SIDES[it.wall], half = (a[0] ? d : w) / 2 - o.size[2] / 2 - 0.002; o.g.position.set(-n[0] * half + a[0] * it.u, it.y + lift, -n[1] * half + a[1] * it.u); o.g.rotation.y = turn * D; }
    else { o.g.position.set(it.x, (isCeiling(it.slug) ? CEILING - o.size[1] : isTop(it.slug) ? this.shelf(it) : isRug(it.slug) ? 0.001 : 0) + lift, it.z); o.g.rotation.y = it.r * D; } }
  shelf(it) { const t = this.under(it); return t ? surface[t.slug] : 0; }
  under(it) { let best = null; for (const s of this.state.items) if (surface[s.slug] && inside(it.x, it.z, s, this.sizeOf(s)) && (!best || surface[s.slug] > surface[best.slug])) best = s; return best; }
  riders(it) { return surface[it.slug] ? this.state.items.filter((i) => isTop(i.slug) && this.under(i) === it) : []; }
  clampItem(it) { const s = this.sizeOf(it), { w, d } = this.state;
    if (it.wall) { const L = SIDES[it.wall].a[0] ? w : d; it.u = clamp(it.u, Math.min(0, -L / 2 + s[0] / 2), Math.max(0, L / 2 - s[0] / 2)); it.y = it.slug === 'own-door' ? 0 : clamp(it.y, 0, CEILING - s[1] - 0.05); return it; }
    const [hx, hz] = reach(it, s); it.x = Math.abs(hx * 2) > w ? 0 : clamp(it.x, -w / 2 + hx, w / 2 - hx); it.z = Math.abs(hz * 2) > d ? 0 : clamp(it.z, -d / 2 + hz, d / 2 - hz); return it; }
  snap(it) { const s = this.sizeOf(it), { w, d } = this.state, [hx, hz] = reach(it, s), g = 0.14;
    if (isTop(it.slug) || isRug(it.slug) || isCeiling(it.slug)) return; for (const q of [-1, 1]) { if (Math.abs(it.x + q * hx - q * w / 2) < g) it.x = q * (w / 2 - hx); if (Math.abs(it.z + q * hz - q * d / 2) < g) it.z = q * (d / 2 - hz); } }
  // Pieces that cannot both be where they are
  clashes() { const out = [], L = this.state.items.filter((i) => !isRug(i.slug) && !isTop(i.slug) && !isCeiling(i.slug));
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (!!a.wall !== !!b.wall || mayOverlap(a.slug, b.slug)) continue; const A = this.sizeOf(a), B = this.sizeOf(b);
      if (a.wall ? a.wall === b.wall && Math.abs(a.u - b.u) < (A[0] + B[0]) / 2 - 0.03 && a.y < b.y + B[1] - 0.03 && b.y < a.y + A[1] - 0.03 : hit(a, A, b, B)) out.push([a, b]); } return out; }
  // Somewhere sensible for a new piece
  findSpot(it) { const s = this.make(it).userData.size, { w, d } = this.state, vis = ['n', 'w', 'e', 's'].sort((a, b) => (this.walls[b].visible ? 1 : 0) - (this.walls[a].visible ? 1 : 0)), other = this.state.items;
    if (isWall(it.slug)) { const free = (t) => !other.some((o) => { if (o.wall !== t.wall) return false; const S = this.sizeOf(o); return Math.abs(o.u - t.u) < (s[0] + S[0]) / 2 && t.y < o.y + S[1] && o.y < t.y + s[1]; });
      for (const k of vis) { const L = SIDES[k].a[0] ? w : d; for (let u = 0; u <= L / 2 - s[0] / 2; u += 0.15) for (const q of [1, -1]) { const t = { ...it, wall: k, u: u * q, y: hang[it.slug] }; if (free(t)) return t; } } return { ...it, wall: vis[0], u: 0, y: hang[it.slug] }; }
    if (isTop(it.slug)) { const t = other.find((o) => surface[o.slug] && !this.riders(o).length); if (t) return { ...it, x: t.x, z: t.z, r: t.r }; }
    if (isRug(it.slug) || isCeiling(it.slug)) return { ...it, x: 0, z: 0, r: 0 };
    const ok = (t) => { const [hx, hz] = reach(t, s); return Math.abs(t.x) + hx <= w / 2 + 1e-6 && Math.abs(t.z) + hz <= d / 2 + 1e-6 && !other.some((o) => !o.wall && !isRug(o.slug) && !isTop(o.slug) && !isCeiling(o.slug) && hit(t, s, o, this.sizeOf(o), 0.04)); };
    if (hugsWall(it.slug)) for (const k of vis) { const { n, a, turn } = SIDES[k], L = a[0] ? w : d, half = (a[0] ? d : w) / 2 - s[2] / 2; for (let u = 0; u <= L / 2; u += 0.12) for (const q of [1, -1]) { const t = { ...it, x: -n[0] * half + a[0] * u * q, z: -n[1] * half + a[1] * u * q, r: turn }; if (ok(t)) return t; } }
    for (let r = 0; r < Math.max(w, d) / 2; r += 0.2) for (let i = 0; i < 16; i++) { const t = { ...it, x: Math.cos(i / 8 * Math.PI + .8) * r, z: Math.sin(i / 8 * Math.PI + .8) * r, r: 0 }; if (ok(t)) return t; }
    return this.clampItem({ ...it, x: 0, z: 0, r: 0 }); }

  light() { const L = []; for (const o of this.nodes.values()) for (const l of o.lights) { const p = v3(l.x, l.y, l.z).applyEuler(o.g.rotation).add(o.g.position); L.push([p, l.power]); }
    this.lamps.forEach((q, i) => { const l = L[i]; q.intensity = this.evening && l ? l[1] * 5.2 : 0; if (l) q.position.copy(l[0]); }); }
  setEvening(on) { this.evening = on; this.sun.intensity = on ? 0.22 : 1.7; this.fill.intensity = on ? 0.06 : 0.55; this.sun.color.set(on ? '#8fa3d6' : '#ffedd2'); this.s.environmentIntensity = on ? 0.15 : 0.48; this.r.toneMappingExposure = on ? 1.15 : 1;
    M.glow('#f6ead2'); M.glow('#8b6f55').emissiveIntensity = on ? 0.75 : 0.05; for (const h of ['#f6ead2', '#fbf1dc']) M.glow(h).emissiveIntensity = on ? 1.25 : 0.1; M.sky().color.set(on ? '#2c3a57' : '#fffaf0'); if (this.state) this.light(); this.wake(true); }
  setPlan(on) { this.plan = on; this.to.el = on ? 89.5 * D : 27 * D; const turns = Math.round(this.az / (2 * Math.PI)) * 2 * Math.PI; this.to.az = turns + (on ? 0 : 45 * D); this.pan.set(0, 0, 0); this.to.zoom = 1; this.wake(); }
  home() { this.pan.set(0, 0, 0); this.setPlan(this.plan); }
  fullTurn() { this.spin = 2 * Math.PI; this.wake(); }
  setZoom(z) { this.to.zoom = clamp(z, 0.6, 3); if (this.to.zoom <= 1) this.pan.multiplyScalar(0.5); this.wake(); this.on.zoom?.(this.to.zoom); }

  select(id) { this.selected = id; this.outline(); this.wake(); }
  outline() { const o = this.nodes.get(this.selected); if (!o) { this.mark.visible = false; return; } const p = 0.05, x = o.size[0] / 2 + p, h = o.size[1], z = o.size[2] / 2 + p, c = 0.16, P = [];
    const Q = o.it.wall ? [[-x, -p, z], [x, -p, z], [x, h + p, z], [-x, h + p, z]] : [[-x, .02, -z], [x, .02, -z], [x, .02, z], [-x, .02, z]]; Q.forEach((a, i) => { const b = Q[(i + 1) % 4]; P.push(v3(...a), v3(...b)); });
    if (!o.it.wall) { P.push(v3(-c / 2, .02, z + .1), v3(0, .02, z + .1 + c / 2), v3(0, .02, z + .1 + c / 2), v3(c / 2, .02, z + .1)); }
    this.mark.geometry.dispose(); this.mark.geometry = new THREE.BufferGeometry().setFromPoints(P); this.mark.position.copy(o.g.position).setY(o.it.wall ? o.it.y : isTop(o.it.slug) ? this.shelf(o.it) : 0); this.mark.rotation.y = o.g.rotation.y;
    const bad = this.clashes().some((c) => c.some((i) => i.id === this.selected)); this.mark.material.color.set(bad ? '#c0392b' : this.evening ? '#e7cf9f' : '#8a6528'); }

  // ---- pointer ----
  cast(e) { const b = this.host.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), this.cam); return this.ray; }
  pick(e) { const h = this.cast(e).intersectObjects([...this.nodes.values()].filter((o) => o.g.visible).map((o) => o.g), true).filter((x) => x.object.userData.id); if (!h.length) return null; const first = h[0]; if (this.state.items.find((i) => i.id === first.object.userData.id && isRug(i.slug))) { const other = h.find((x) => x.distance < first.distance + 0.05 && x.object.userData.id !== first.object.userData.id); if (other) return other; } return first; }
  floorPoint(e, y = 0) { return this.cast(e).ray.intersectPlane(new THREE.Plane(v3(0, 1, 0), -y), v3(0, 0, 0)); }
  wallPoint(e) { const ray = this.cast(e).ray, { w, d } = this.state; let best; for (const [k, { n, a }] of Object.entries(SIDES)) { if (!this.walls[k].visible) continue; const half = (a[0] ? d : w) / 2, p = ray.intersectPlane(new THREE.Plane(v3(n[0], 0, n[1]), half), v3(0, 0, 0)); if (!p) continue; const u = p.x * a[0] + p.z * a[1], over = Math.max(0, Math.abs(u) - (a[0] ? w : d) / 2); if (!best || over < best.over) best = { wall: k, u, y: p.y, over }; } return best; }
  listen() {
    const el = this.r.domElement, off = this.off = new AbortController(), o = { signal: off.signal }, P = new Map(); let drag = null, look = null, pinch = null, moved = 0;
    el.style.touchAction = this.mini ? 'pan-y' : 'none';
    el.addEventListener('pointerdown', (e) => {
      if (e.button === 1) return; P.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); moved = 0; this.idle = false; this.spin = 0;
      if (P.size === 2) { drag = look = null; const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: this.to.zoom, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
      const h = !this.mini && e.button === 0 && !e.shiftKey && this.pick(e), it = h && this.state.items.find((i) => i.id === h.object.userData.id);
      if (it && (!isRug(it.slug) || it.id === this.selected || e.pointerType === 'mouse')) { const g = it.wall ? this.wallPoint(e) : this.floorPoint(e, h.point.y); drag = { it, y: h.point.y, at: it.wall ? { du: it.u - (g.wall === it.wall ? g.u : it.u), dy: it.y - g.y } : { dx: it.x - g.x, dz: it.z - g.z }, ride: this.riders(it).map((r) => [r, r.x - it.x, r.z - it.z]) }; }
      else look = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey };
    }, o);
    el.addEventListener('pointermove', (e) => {
      const was = P.get(e.pointerId); if (!was) { if (!this.mini && e.pointerType === 'mouse') { const h = this.pick(e); el.style.cursor = h ? 'move' : 'grab'; } return; }
      const dx = e.clientX - was[0], dy = e.clientY - was[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pinch && P.size === 2) { const [a, b] = [...P.values()], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; this.setZoom(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d); this.shift(m[0] - pinch.m[0], m[1] - pinch.m[1]); pinch.m = m; return; }
      if (moved < 5) return;
      if (drag) { const it = drag.it; if (!drag.on) { drag.on = true; this.on.grab?.(it); }
        if (it.wall) { const p = this.wallPoint(e); if (p) { it.wall = p.wall; it.u = p.u + drag.at.du; it.y = p.y + drag.at.dy; } } else { const p = this.floorPoint(e, drag.y); if (p) { it.x = p.x + drag.at.dx; it.z = p.z + drag.at.dz; } }
        this.clampItem(it); this.snap(it); for (const [r, x, z] of drag.ride) { r.x = it.x + x; r.z = it.z + z; }
        for (const q of this.nodes.values()) this.settle(q); this.light(); this.outline(); this.wake(true); this.on.moving?.(it); }
      else if (look?.pan) this.shift(dx, dy);
      else if (look) { el.style.cursor = 'grabbing'; this.to.az -= dx * 0.0075; if (!this.mini && !this.plan) this.to.el = clamp(this.to.el + dy * 0.005, 8 * D, 80 * D); this.wake(); }
    }, o);
    const up = (e) => { if (!P.delete(e.pointerId)) return; if (P.size) { pinch = null; look = null; return; } pinch = null;
      if (drag?.on) this.on.dropped?.(drag.it); else if (moved < 5 && e.type === 'pointerup' && !this.mini) this.on.pick?.(drag?.it?.id ?? this.pick(e)?.object.userData.id ?? null); drag = look = null; };
    el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o); el.addEventListener('contextmenu', (e) => !this.mini && e.preventDefault(), o);
    if (!this.mini) el.addEventListener('wheel', (e) => { e.preventDefault(); e.stopPropagation(); this.setZoom(this.to.zoom * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014))); }, { ...o, passive: false });
  }
  shift(dx, dy) { const k = this.cam.position.length() * Math.tan(this.cam.fov * D / 2) * 2 / this.host.clientHeight, r = v3(1, 0, 0).applyQuaternion(this.cam.quaternion), u = v3(0, 1, 0).applyQuaternion(this.cam.quaternion); this.pan.addScaledVector(r, -dx * k).addScaledVector(u, dy * k).clampLength(0, 3.5); this.wake(); }
  ringSpot() { const p = v3(Math.sin(this.az) * this.ringR, -0.16, Math.cos(this.az) * this.ringR).project(this.cam); return [(p.x + 1) / 2 * this.host.clientWidth, (1 - p.y) / 2 * this.host.clientHeight]; }
  picture(bg) { const sel = this.selected, { clientWidth: w, clientHeight: h } = this.host; this.selected = null; this.place(); this.mark.visible = false; this.r.setPixelRatio(Math.max(2, 2000 / w)); this.r.setSize(w, h); this.r.shadowMap.needsUpdate = true; this.r.render(this.s, this.cam);
    const src = this.r.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0); this.selected = sel; this.resize(); return new Promise((ok) => c.toBlob(ok, 'image/png')); }
}

const reach = (it, s) => { const c = Math.abs(Math.cos(it.r * D)), n = Math.abs(Math.sin(it.r * D)); return [s[0] / 2 * c + s[2] / 2 * n, s[0] / 2 * n + s[2] / 2 * c]; };
const local = (x, z, it) => { const c = Math.cos(it.r * D), n = Math.sin(it.r * D), dx = x - it.x, dz = z - it.z; return [dx * c - dz * n, dx * n + dz * c]; };
const inside = (x, z, it, s) => { const [a, b] = local(x, z, it); return Math.abs(a) < s[0] / 2 && Math.abs(b) < s[2] / 2; };
function hit(a, A, b, B, gap = -0.05) { // do two turned rectangles touch?
  const ax = (i) => [[Math.cos(i.r * D), -Math.sin(i.r * D)], [Math.sin(i.r * D), Math.cos(i.r * D)]], U = ax(a), W = ax(b), t = [b.x - a.x, b.z - a.z], dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  return [...U, ...W].every((n) => Math.abs(dot(t, n)) < Math.abs(dot(U[0], n)) * A[0] / 2 + Math.abs(dot(U[1], n)) * A[2] / 2 + Math.abs(dot(W[0], n)) * B[0] / 2 + Math.abs(dot(W[1], n)) * B[2] / 2 + gap);
}
let blotMap; function blot() { if (blotMap) return blotMap; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.shadowBlur = 20; g.shadowColor = '#1b130b'; g.shadowOffsetX = 300; g.fillRect(-278, 22, 84, 84); return (blotMap = new THREE.CanvasTexture(c)); }
