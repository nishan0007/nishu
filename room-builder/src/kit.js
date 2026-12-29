// A small kit for building furniture out of soft and turned shapes. Units are metres.
// Origin is on the floor under the middle of the piece, and the front faces +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (a) => new THREE.Vector3(...a);
const sp = (v, e) => Math.sign(v) * Math.abs(v) ** e;
export const D = Math.PI / 180;

export function offsetBand(pts, t, cap = 1) {
  const n = pts.length, L = [], R = [], nr = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    const N = [-dy / l, dx / l]; nr.push(N);
    L.push([pts[i][0] + N[0] * t / 2, pts[i][1] + N[1] * t / 2]); R.push([pts[i][0] - N[0] * t / 2, pts[i][1] - N[1] * t / 2]);
  }
  const end = (i, s) => Array.from({ length: 9 }, (_, k) => {
    const a = (k + 1) / 10 * Math.PI, N = nr[i], T = [N[1] * s, -N[0] * s], c = Math.cos(a) * t / 2 * s, d = Math.sin(a) * t / 2 * cap;
    return [pts[i][0] + N[0] * c + T[0] * d, pts[i][1] + N[1] * c + T[1] * d];
  });
  return new THREE.Shape([...L, ...end(n - 1, 1), ...R.reverse(), ...end(0, -1)].map((p) => new THREE.Vector2(...p)));
}
export const arc = (r, a0, a1, n = 40, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
// Evenly spaced points along a path, with the direction of travel
export function along(pts, step) {
  const c = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) c.add(new THREE.LineCurve(new THREE.Vector2(...pts[i - 1]), new THREE.Vector2(...pts[i])));
  const n = Math.round(c.getLength() / step); return Array.from({ length: n + 1 }, (_, i) => c.getPointAt(Math.min(i / n, 0.9999))).map((p) => [p.x, p.y]);
}
export const uPath = (w, d, r) => [[-w / 2, -d / 2], ...arc(r, 180, 90, 10, -w / 2 + r, d / 2 - r), ...arc(r, 90, 0, 10, w / 2 - r, d / 2 - r), [w / 2, -d / 2]];
export const oval = (w, d, e = 2, n = 72) => new THREE.Shape(Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return new THREE.Vector2(sp(Math.cos(a), 2 / e) * w / 2, sp(Math.sin(a), 2 / e) * d / 2); }));
export const blob = (pts, n = 90) => new THREE.Shape(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], 0)), true, 'centripetal').getPoints(n).slice(0, -1).map((p) => new THREE.Vector2(p.x, p.y)));
export const fluteShape = (r, n, amp) => new THREE.Shape(Array.from({ length: n * 10 }, (_, i) => { const a = i / (n * 10) * 2 * Math.PI, q = r - amp + amp * Math.abs(Math.sin(a * n / 2)) ** 0.6; return new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q); }));

export class Kit {
  parts = new Map(); lights = []; seed = 1;
  put(geo, mat, p = [0, 0, 0], r = [0, 0, 0], g) {
    let q = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
    if (g !== 'keep') this.uv(q, g);
    q.applyMatrix4(new THREE.Matrix4().compose(V(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    this.parts.has(mat) || this.parts.set(mat, []); this.parts.get(mat).push(q); return this;
  }
  // World-size texture mapping, with timber grain running along the length of each part
  uv(q, g) {
    q.computeBoundingBox(); const s = q.boundingBox.getSize(new THREE.Vector3()), P = q.attributes.position, N = q.attributes.normal, u = new Float32Array(P.count * 2);
    const long = g ? 'xyz'.indexOf(g) : s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2, o = (this.seed = this.seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < P.count; i += 3) {
      const n = [0, 1, 2].map((k) => Math.abs(N.getComponent(i, k) + N.getComponent(i + 1, k) + N.getComponent(i + 2, k))), m = n.indexOf(Math.max(...n));
      let [a, b] = [0, 1, 2].filter((k) => k !== m); if (a === long) [a, b] = [b, a];
      for (let k = i; k < i + 3; k++) { u[k * 2] = P.getComponent(k, a) * 2 + o; u[k * 2 + 1] = P.getComponent(k, b) + o * 7; }
    }
    q.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  }
  // y is always the underside
  box(w, h, d, m, x = 0, y = 0, z = 0, r = 0.006, rot = [0, 0, 0], g) { return this.put(new RoundedBoxGeometry(w, h, d, r > 0.02 ? 5 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, [x, y + h / 2, z], rot, g); }
  cyl(r1, r2, h, m, x = 0, y = 0, z = 0, seg = 32) { return this.put(new THREE.CylinderGeometry(r1, r2, h, seg), m, [x, y + h / 2, z]); }
  // A stuffed cushion. e: how square the plan is, f: how flat the faces are
  cush(w, h, d, m, x = 0, y = 0, z = 0, rot = [0, 0, 0], e = 0.24, f = 0.5) {
    const s = new THREE.SphereGeometry(1, 48, 24), P = s.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const v = Math.asin(THREE.MathUtils.clamp(P.getY(i), -1, 1)), a = Math.atan2(P.getZ(i), P.getX(i)), c = Math.max(Math.cos(v), 0) ** f;
      P.setXYZ(i, c * sp(Math.cos(a), e) * w / 2, sp(Math.sin(v), f) * h / 2, c * sp(Math.sin(a), e) * d / 2);
    }
    s.computeVertexNormals(); return this.put(s, m, [x, y + h / 2, z], rot);
  }
  pillow(s, m, x, y, z, ry = 0, lean = -18, t = 0.15) { return this.cush(s, t, s, m, x, y + s / 2 - t / 2, z, [(90 + lean) * D, ry * D, 0], 0.32, 0.95); }
  ball(r, m, x, y, z, sy = 1) { return this.put(new THREE.SphereGeometry(r, 32, 20).scale(1, sy, 1), m, [x, y + r * sy, z]); }
  stick(a, b, r, m, r2 = r) {
    const A = V(a), B = V(b), l = A.distanceTo(B), g = new THREE.CylinderGeometry(r2, r, l, 14);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    return this.put(g, m, A.add(B).multiplyScalar(0.5).toArray());
  }
  bar(a, b, w, d, m, r = 0.004) {
    const A = V(a), B = V(b), g = new RoundedBoxGeometry(w, A.distanceTo(B), d, 2, r);
    this.uv(g.toNonIndexed()); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    return this.put(g, m, A.add(B).multiplyScalar(0.5).toArray());
  }
  tube(pts, r, m, closed = false, n = 70) { return this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V), closed, 'centripetal'), n, r, 12, closed), m); }
  ring(R, r, m, x = 0, y = 0, z = 0, rot = [Math.PI / 2, 0, 0]) { return this.put(new THREE.TorusGeometry(R, r, 12, 72), m, [x, y, z], rot); }
  cap(r, l, m, p, rot) { return this.put(new THREE.CapsuleGeometry(r, Math.max(l - 2 * r, 0.001), 6, 14), m, p, rot); }
  turn(prof, m, x = 0, y = 0, z = 0, seg = 48) { return this.put(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(...p)), seg), m, [x, y, z]); }
  disc(r, h, b, m, x = 0, y = 0, z = 0) {
    const p = [[0, 0]]; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; p.push([r - b + Math.cos(a) * b, b + Math.sin(a) * b]); }
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push([r - b + Math.cos(a) * b, h - b + Math.sin(a) * b]); } p.push([0, h]);
    return this.turn(p, m, x, y, z, 64);
  }
  // A plan shape given thickness and soft edges. In plan, +y points to the back of the piece.
  slab(shape, h, r, m, y = 0, x = 0, z = 0, crease = 0.7) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * r, bevelEnabled: r > 0, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: r > 0.03 ? 6 : 3, curveSegments: 24 });
    g.translate(0, 0, r); g.rotateX(-Math.PI / 2); return this.put(toCreasedNormals(g, crease), m, [x, y, z]);
  }
  // A flat outline standing upright
  panel(shape, t, m, p, rot = [0, 0, 0], g = 'y') { const q = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 32 }); q.translate(0, 0, -t / 2); return this.put(toCreasedNormals(q, 0.6), m, p, rot, g); }
  light(x, y, z, power = 1) { this.lights.push({ x, y, z, power }); return this; }
  // Merge by material, then stretch the last few millimetres so the piece is exactly its listed size
  done(dim) {
    const g = new THREE.Group();
    for (const [mat, list] of this.parts) { const mesh = new THREE.Mesh(mergeGeometries(list), mat); mesh.castShadow = !mat.transparent && !mat.userData.glow; mesh.receiveShadow = true; g.add(mesh); }
    {
      const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), k = !dim ? [1, 1, 1] : [dim[0] / s.x, dim[1] / s.y, dim[2] / s.z];
      const m = new THREE.Matrix4().makeScale(...k).multiply(new THREE.Matrix4().makeTranslation(-c.x, -b.min.y, -c.z)); g.children.forEach((o) => o.geometry.applyMatrix4(m));
      this.lights.forEach((l) => { l.x = (l.x - c.x) * k[0]; l.y = (l.y - b.min.y) * k[1]; l.z = (l.z - c.z) * k[2]; });
      g.userData.size = [s.x * k[0], s.y * k[1], s.z * k[2]];
    }
    g.userData.lights = this.lights; return g;
  }
}
