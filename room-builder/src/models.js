// One builder per piece. (k: kit, c: colour hex, id: colour id)
import * as THREE from 'three';
import { M } from './materials.js';
import { Kit, D, arc, along, uPath, oval, blob, fluteShape, offsetBand } from './kit.js';

const wood = (id) => M.wood(id);
const tan = '#a9602f', oatmeal = '#d9cdb9', ivory = '#ece6da';
const legs4 = (k, w, d, h, m, r = 0.018, splay = 0.03, r2 = r * 0.65) => { for (const x of [-1, 1]) for (const z of [-1, 1]) k.stick([x * (w / 2 + splay), 0, z * (d / 2 + splay)], [x * w / 2, h, z * d / 2], r2, m, r); };
const cageBase = (k, R1, R2, h, n, m, y = 0.012) => { k.ring(R1, 0.011, m, 0, y, 0); k.ring(R2, 0.009, m, 0, h - 0.01, 0); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI; k.stick([Math.cos(a) * R1, y, Math.sin(a) * R1], [Math.cos(a) * R2, h, Math.sin(a) * R2], 0.0105, m); } };
const channels = (k, pts, step, r, y0, y1, m, lean = 0) => along(pts, step).forEach(([x, y]) => { const l = Math.hypot(x, y) || 1; k.cap(r, y1 - y0, m, [x + x / l * lean, (y0 + y1) / 2, -(y + y / l * lean)]); });
const vase = {
  round: (k, m, x, y, z, s) => k.turn([[0, 0], [.09, 0], [.16, .04], [.2, .12], [.2, .2], [.16, .28], [.08, .325], [.06, .34], [.075, .365], [.065, .365], [.05, .34]].map((p) => [p[0] * s, p[1] * s]), m, x, y, z),
  bottle: (k, m, x, y, z, s) => k.turn([[0, 0], [.07, 0], [.12, .05], [.135, .12], [.12, .2], [.07, .27], [.035, .32], [.03, .4], [.045, .43], [.035, .43], [.022, .4]].map((p) => [p[0] * s, p[1] * s]), m, x, y, z),
  gourd: (k, m, x, y, z, s) => k.turn([[0, 0], [.06, 0], [.1, .04], [.11, .09], [.09, .14], [.05, .165], [.065, .2], [.065, .235], [.03, .265], [.022, .29], [.035, .31], [.02, .31]].map((p) => [p[0] * s, p[1] * s]), m, x, y, z),
};
const cream = () => M.ceramic('#e8e1d3'), celadon = () => M.ceramic('#8ba394'), rustC = () => M.ceramic('#a8492c');

const P = {
  'mingyue-crescent-sofa'(k, c) {
    const f = M.boucle(c), cy = -1.15, seat = arc(1.28, 47, 133, 40, 0, cy), back = arc(1.62, 38, 142, 48, 0, cy);
    k.slab(offsetBand(arc(1.27, 52, 128, 30, 0, cy), .62, .3), .1, 0, M.matte('#2a241f'));
    k.slab(offsetBand(seat, .92, .55), .36, .13, f, .08).slab(offsetBand(back, .3, 1), .68, .13, f, .09);
    for (const s of [-1, 1]) k.ball(.155, f, s * .72, .425, .02 - .13);
  },
  'jade-channel-sofa'(k, c) {
    const f = M.velvet(c), b = M.brass();
    k.box(2.2, .16, .74, f, 0, .15, .02, .04).box(2.3, .025, .8, b, 0, .11, 0, .01);
    for (const x of [-1.05, 1.05]) for (const z of [-.33, .33]) k.stick([x, 0, z], [x, .12, z], .012, b);
    channels(k, uPath(2.26, .76, .2), .098, .06, .15, .72, f);
    for (const s of [-1, 1]) k.cush(1.05, .19, .66, f, s * .53, .29, .1, [0, 0, 0], .16, .4).cap(.085, .42, f, [s * .72, .56, -.14], [0, 0, 90 * D]);
  },
  'shan-modular-sofa'(k, c) {
    const f = M.linen(c);
    for (const x of [-1, 0, 1]) k.box(.98, .06, .84, M.matte('#2a241f'), x, 0, 0).box(1, .26, .98, f, x, .04, 0, .09).cush(.99, .24, .76, f, x, .24, .1, [0, 0, 0], .14, .42).cush(.97, .46, .3, f, x, .34, -.34, [-6 * D, 0, 0], .2, .4);
    for (const s of [-1, 1]) k.box(.24, .52, .98, f, s * 1.54, .04, 0, .11);
    k.pillow(.46, M.linen(oatmeal), -1.12, .46, -.02, 14).pillow(.42, M.linen(ivory), .1, .46, -.02, -6).pillow(.44, M.linen('#b28a62'), 1.12, .46, -.02, -14);
  },
  'suzhou-walnut-sofa'(k, c) {
    const w = wood('walnut'), f = M.boucle(c);
    for (const x of [-1.06, 1.06]) for (const z of [-.4, .4]) k.stick([x, 0, z], [x, z < 0 ? .82 : .62, z - (z < 0 ? .03 : 0)], .015, w, .021);
    k.box(2.14, .06, .05, w, 0, .25, .4).box(2.14, .06, .05, w, 0, .25, -.4).box(2.1, .03, .78, w, 0, .26, 0);
    k.tube([[-1.12, .84, -.42], [-.9, .8, -.44], [0, .815, -.46], [.9, .8, -.44], [1.12, .84, -.42]], .02, w);
    for (let i = 0; i < 22; i++) k.stick([-1 + i * 2 / 21, .29, -.41], [-1 + i * 2 / 21, .81, -.45], .008, w);
    for (const s of [-1, 1]) { k.tube([[s * 1.06, .74, -.43], [s * 1.07, .66, -.1], [s * 1.08, .62, .44]], .019, w); for (let i = 0; i < 6; i++) k.stick([s * 1.06, .29, -.28 + i * .115], [s * 1.07, .67 - i * .008, -.28 + i * .115], .007, w); }
    for (const s of [-1, 1]) k.cush(1.03, .17, .76, f, s * .52, .29, .02, [0, 0, 0], .13, .42).cush(1.0, .4, .2, f, s * .52, .43, -.29, [-10 * D, 0, 0], .16, .5);
    k.pillow(.42, M.leather(tan), -.74, .46, -.06, 16);
  },
  'cloud-l-sectional'(k, c) {
    const f = M.linen(c), dark = M.matte('#2a241f'), z = -.36;
    k.box(2.5, .06, .74, dark, 0, 0, z).box(.8, .06, 1.4, dark, .9, 0, 0);
    k.box(1.86, .28, .94, f, -.44, .04, z, .11).box(.92, .28, 1.66, f, .92, .04, 0, .11);
    for (const x of [-.8, .02]) k.cush(.84, .22, .74, f, x, .25, z + .1, [0, 0, 0], .16, .42).cush(.82, .42, .28, f, x, .36, z - .32, [-6 * D, 0, 0], .22, .42);
    k.cush(.9, .22, 1.44, f, .92, .25, .1, [0, 0, 0], .16, .42).cush(.86, .42, .28, f, .92, .36, z - .32, [-6 * D, 0, 0], .22, .42);
    k.box(.24, .5, .94, f, -1.3, .04, z, .115);
    k.pillow(.44, M.leather(tan), -.98, .45, -.5, 16).pillow(.4, M.linen(ivory), .96, .45, -.5, -10);
  },
  'opaline-velvet-sofa'(k, c) {
    const f = M.velvet(c), s = M.steel();
    k.slab(blob([[-1.05, -.1], [-.96, -.42], [-.62, -.5], [-.28, -.34], [.2, -.12], [.75, -.2], [1.02, -.05], [1.02, .3], [.6, .44], [0, .42], [-.6, .32], [-.95, .14]]), .27, .1, f, .17);
    k.slab(offsetBand(along([[-1, .02], ...arc(.3, 170, 110, 6, -.72, .12), [-.3, .47], [.3, .5], ...arc(.28, 90, 0, 8, .74, .22), [1.02, -.02]], .05), .17, 1), .5, .08, f, .29);
    for (const [x, z] of [[-.8, .32], [-.3, .24], [.3, .02], [.92, .08], [.85, -.34], [-.65, -.2]]) k.stick([x * 1.06, 0, z * 1.15], [x, .2, z], .007, s, .013);
  },
  'yun-sofa-bed'(k, c) {
    const w = wood('oak'), f = M.linen(c);
    for (const s of [-1, 1]) { k.box(.06, .6, .06, w, s * .98, 0, .39).box(.06, .6, .06, w, s * .98, 0, -.36).box(.075, .035, .86, w, s * .98, .59, 0, .012).box(.04, .05, .7, w, s * .98, .2, 0); for (let i = 0; i < 3; i++) k.box(.02, .36, .03, w, s * .98, .24, -.2 + i * .19); }
    k.box(1.92, .09, .04, w, 0, .17, .39).box(1.92, .05, .76, w, 0, .19, 0).box(1.92, .05, .04, w, 0, .68, -.4);
    for (const x of [-.62, 0, .62]) k.cush(.63, .17, .74, f, x, .235, .03, [0, 0, 0], .13, .4).cush(.62, .46, .19, f, x, .38, -.27, [-9 * D, 0, 0], .16, .48);
    k.pillow(.42, M.linen('#4d5b41'), .68, .39, -.04, -14);
  },
  'scallop-lounge-chair'(k, c) {
    const f = M.velvet(c), b = M.brass(), N = 11;
    k.disc(.25, .022, .01, b).cyl(.024, .03, .14, b, 0, .02, 0).disc(.36, .16, .075, f, 0, .15, .05).disc(.355, .15, .07, f, 0, .32, .06);
    for (let i = 0; i < N; i++) { const t = i / (N - 1) * 2 - 1, a = (90 - t * 104) * D, h = .72 - Math.abs(t) ** 2.2 * .3, tilt = .3; k.put(new THREE.CapsuleGeometry(.077, h - .15, 6, 14).scale(1, 1, .8), f, [Math.cos(a) * (.33 + h * .14), .2 + h / 2, -Math.sin(a) * (.31 + h * .12)], [tilt * -1, (a - Math.PI / 2), 0]); }
  },
  'bao-boucle-armchair'(k, c) {
    const f = M.boucle(c);
    k.cyl(.29, .29, .07, wood('walnut')).disc(.39, .24, .11, f, 0, .06, .02).disc(.31, .17, .08, f, 0, .28, .06).slab(offsetBand(arc(.31, -18, 198, 40), .23, 1), .55, .11, f, .08);
  },
  'sloane-sling-chair'(k, c) {
    const s = M.steel(), f = M.leather(c), w = wood('walnut');
    for (const x of [-.32, .32]) k.stick([x, 0, .4], [x, .56, .36], .012, s).stick([x, 0, -.32], [x, .92, -.46], .012, s).stick([x, .56, .36], [x, .58, -.38], .012, s).stick([x, .1, .39], [x, .1, -.34], .009, s).box(.05, .022, .5, w, x, .575, .06, .01);
    k.stick([-.32, .32, .38], [.32, .32, .38], .011, s).stick([-.32, .9, -.45], [.32, .9, -.45], .011, s).stick([-.32, .1, -.34], [.32, .1, -.34], .009, s);
    for (let i = 0; i < 5; i++) k.cap(.062, .57, f, [0, .36 - i * .014, .32 - i * .115], [0, 0, 90 * D]);
    for (let i = 0; i < 5; i++) k.cap(.064, .57, f, [0, .41 + i * .118, -.2 - i * .056], [0, 0, 90 * D]);
  },
  'hangzhou-daybed'(k, c, id) {
    const w = wood(id === 'charcoal' ? 'ebony' : 'walnut'), f = M.linen(id === 'charcoal' ? '#4a4641' : ivory);
    for (const x of [-.94, .94]) for (const z of [-.38, .38]) k.box(.08, .3, .08, w, x, 0, z);
    k.box(2, .07, .06, w, 0, .22, .41).box(2, .07, .06, w, 0, .22, -.41).box(.06, .07, .8, w, -.97, .22, 0).box(.06, .07, .8, w, .97, .22, 0).box(1.9, .03, .8, w, 0, .25, 0).box(1.86, .03, .04, w, 0, .09, .38);
    k.box(1.98, .035, .035, w, 0, .725, -.41).box(1.98, .025, .025, w, 0, .5, -.41); for (let i = 0; i <= 12; i++) k.box(.02, i % 3 ? .22 : .46, .02, w, -.97 + i * .1617, i % 3 ? .51 : .28, -.41);
    for (let i = 0; i < 6; i++) k.box(.16, .016, .018, w, -.81 + i * .323, .61 + (i % 2) * .05, -.41);
    k.box(.03, .03, .55, w, -.97, .6, -.14).box(.025, .36, .025, w, -.97, .28, .12);
    k.cush(1.86, .19, .76, f, 0, .275, .01, [0, 0, 0], .1, .36).cap(.09, .56, M.leather(tan), [-.8, .54, -.04], [90 * D, 0, 0]);
    k.pillow(.42, M.linen('#b79a72'), .42, .45, -.2, 4).pillow(.38, M.velvet('#9c4a2c'), .72, .45, -.18, -8);
  },
  'mulberry-silk-pouf'(k, c) {
    const g = new THREE.SphereGeometry(1, 160, 40), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; const r = Math.hypot(x, z), a = Math.atan2(z, x) + Math.max(y, 0) * .35, pl = 1 - .045 * Math.abs(Math.sin(a * 11)) * Math.min(1, r * 1.6), dip = y > 0 ? 1 - .75 * Math.exp(-((r / .3) ** 2)) : 1; p.setXYZ(i, x ** 1 * pl * .49, Math.sign(y) * Math.abs(y) ** .75 * .16 * pl * dip + .16, z * pl * .49); }
    g.computeVertexNormals(); k.put(g, M.silk(c));
  },
  'plume-velvet-ottoman'(k, c) { k.cyl(.262, .265, .05, M.brass(), 0, 0, 0, 48).slab(fluteShape(.27, 30, .016), .37, .05, M.velvet(c), .05, 0, 0, 1.1).disc(.225, .04, .02, M.velvet(c), 0, .39, 0); },
  'quanyi-horseshoe-chair'(k, c, id) {
    const w = wood(id);
    for (const x of [-.27, .27]) k.stick([x * 1.06, 0, .25], [x, .78, .2], .015, w, .017).stick([x * 1.06, 0, -.25], [x * .9, .9, -.27], .015, w, .017);
    k.box(.62, .045, .56, w, 0, .445, 0, .008).box(.5, .02, .44, M.leather('#26211d'), 0, .485, 0, .01).box(.54, .05, .02, w, 0, .39, .25).box(.54, .03, .024, w, 0, .08, .26).box(.024, .03, .5, w, -.28, .14, 0).box(.024, .03, .5, w, .28, .14, 0).box(.54, .03, .024, w, 0, .14, -.26);
    k.tube([[-.4, .735, .3], [-.355, .74, .22], [-.32, .8, .02], [-.25, .89, -.2], [-.12, .945, -.3], [0, .955, -.325], [.12, .945, -.3], [.25, .89, -.2], [.32, .8, .02], [.355, .74, .22], [.4, .735, .3]], .018, w);
    k.tube([[-.29, .49, .04], [-.31, .64, .04], [-.315, .79, .03]], .009, w).tube([[.29, .49, .04], [.31, .64, .04], [.315, .79, .03]], .009, w);
    k.box(.15, .48, .016, w, 0, .475, -.275, .005, [-6 * D, 0, 0]).ring(.028, .003, M.brass(), 0, .8, -.272, [-6 * D, 0, 0]);
  },
  'magistrate-yokeback-chair'(k, c, id) {
    const w = wood(id);
    for (const x of [-.22, .22]) k.stick([x * 1.1, 0, .22], [x, .47, .19], .014, w, .017).stick([x * 1.1, 0, -.22], [x * .93, 1.03, -.25], .014, w, .017);
    k.box(.5, .045, .46, w, 0, .435, 0, .008).cush(.44, .055, .4, M.linen(ivory), 0, .46, 0, [0, 0, 0], .16, .5).box(.44, .028, .022, w, 0, .09, .22).box(.022, .028, .42, w, -.235, .15, 0).box(.022, .028, .42, w, .235, .15, 0).box(.44, .05, .02, w, 0, .385, .2);
    k.tube([[-.285, 1.045, -.225], [-.2, 1.03, -.25], [-.09, 1.045, -.262], [0, 1.062, -.265], [.09, 1.045, -.262], [.2, 1.03, -.25], [.285, 1.045, -.225]], .017, w).box(.13, .57, .015, w, 0, .475, -.225, .005, [-4 * D, 0, 0]);
  },
  'lune-barrel-dining-chair'(k, c) { const f = M.velvet(c); cageBase(k, .2, .2, .36, 8, M.brass()); k.disc(.25, .08, .035, f, 0, .34, .01).cush(.44, .13, .42, f, 0, .39, .03, [0, 0, 0], .6, .5); channels(k, arc(.235, -32, 212, 40), .072, .042, .35, .82, f, .01); },
  'kerala-cane-dining-chair'(k, c, id) {
    const w = wood(id);
    for (const x of [-.2, .2]) k.stick([x, 0, .22], [x, .43, .2], .012, w, .017).stick([x, 0, -.24], [x, .83, -.24], .014, w, .016);
    k.box(.44, .04, .44, w, 0, .405, 0).cush(.43, .06, .43, M.linen(ivory), 0, .435, .01, [0, 0, 0], .13, .45);
    k.box(.42, .028, .025, w, 0, .8, -.24).box(.42, .025, .022, w, 0, .53, -.24).box(.38, .25, .004, M.cane(), 0, .553, -.24, 0.001);
  },
  'arc-boucle-dining-chair'(k, c) {
    const w = wood('walnut'), f = M.boucle(c); legs4(k, .36, .34, .42, w, .019, .04, .011);
    for (const s of [-1, 1]) k.stick([s * .17, .42, -.18], [s * .17, .66, -.245], .014, w); k.cush(.5, .11, .48, f, 0, .39, .02, [0, 0, 0], .34, .45);
    k.slab(offsetBand(arc(.5, 62, 118, 24, 0, -.25), .07, 1), .26, .034, f, .56);
  },
  'peacock-tufted-chair'(k, c) {
    const w = wood('walnut'), f = M.velvet(c); legs4(k, .56, .32, .31, w, .021, .06, .012);
    for (const s of [-1, 1]) k.stick([s * .24, .3, -.17], [s * .22, .5, -.24], .016, w);
    k.cush(.82, .14, .54, f, 0, .28, .02, [0, 0, 0], .4, .5).cush(.7, .3, .11, f, 0, .4, -.22, [-9 * D, 0, 0], .28, .45);
    for (let x = -2; x <= 2; x++) for (const z of [-.08, .1]) k.ball(.011, f, x * .14, .407, z, .5);
  },
  'halo-counter-stool'(k, c) { const f = M.velvet(c), b = M.brass(); legs4(k, .26, .26, .66, b, .011, .075, .009); k.ring(.225, .009, b, 0, .26, 0).disc(.215, .1, .045, f, 0, .65, .01).slab(offsetBand(arc(.195, 14, 166, 30), .055, 1), .2, .027, f, .72); },
  'fan-folding-chair'(k, c, id) {
    const w = wood(id);
    for (const s of [-1, 1]) k.bar([s * .205, 0, .22], [s * .205, .9, -.24], .022, .034, w).bar([s * .175, 0, -.23], [s * .175, .46, .19], .022, .03, w);
    for (let i = 0; i < 6; i++) k.box(.4, .016, .055, w, 0, .45, .17 - i * .066); for (let i = 0; i < 4; i++) k.box(.4, .05, .014, w, 0, .6 + i * .075, -.1 - i * .038, .005, [-27 * D, 0, 0]);
    k.stick([-.19, .1, -.14], [.19, .1, -.14], .009, w).stick([-.2, .12, .16], [.2, .12, .16], .009, w);
  },
  'monolith-marble-dining-table'(k, c, id) { const s = M.stone(id); k.disc(.65, .032, .014, s, 0, .718, 0).turn([[0, 0], [.32, 0], [.325, .015], [.29, .06], [.2, .2], [.125, .36], [.095, .47], [.11, .6], [.17, .718], [0, .718]], s).ring(.1, .009, M.brass(), 0, .46, 0); },
  'colonnade-oval-dining-table'(k, c, id) { const w = wood(id); k.slab(oval(2.2, 1.04, 2.5), .04, .014, w, .71); for (const x of [-.55, .55]) k.slab(fluteShape(.23, 34, .012), .68, 0, w, .03, x, 0, .5).cyl(.225, .225, .03, wood('ebony'), x, 0, 0); },
  'ridge-walnut-dining-table'(k, c, id) { const w = wood(id); k.slab(oval(2.2, .95, 7), .034, .012, w, .716); for (const x of [-.8, .8]) { for (const z of [-.3, .3]) k.stick([x * 1.12, 0, z * 1.3], [x, .72, z * .8], .017, w, .027); k.box(.045, .05, .66, w, x * 1.04, .4, 0); } k.box(1.66, .045, .04, w, 0, .405, 0); },
  'orbit-nesting-coffee-tables'(k, c, id) { const s = M.stone(id), b = M.brass(); for (const [x, z, r, h, y] of [[-.1, 0, .42, .37, 0], [.23, -.12, .29, .47, 0]]) { k.disc(r, .022, .008, s, x, h - .022, z); for (const yy of [.008, h - .03]) k.ring(r - .02, .008, b, x, yy + y, z); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.stick([x + Math.cos(a) * (r - .02), 0, z + Math.sin(a) * (r - .02)], [x + Math.cos(a) * (r - .02), h - .02, z + Math.sin(a) * (r - .02)], .007, b); } } },
  'terra-travertine-coffee-table'(k, c, id) { const s = M.stone(id); k.slab(oval(1.2, .8, 2.7), .1, .04, s, .25); k.slab(oval(.4, .42, 2.8), .26, .02, s, 0, -.26, .02).slab(oval(.36, .4, 2.8), .26, .02, s, 0, .28, -.02); },
  'crane-side-table'(k, c, id) { const s = M.stone(id), b = M.brass(); k.disc(.17, .05, .01, s, .02, 0, 0).disc(.22, .02, .008, s, 0, .53, 0).stick([.13, .04, 0], [.13, .64, 0], .011, b).ring(.02, .006, b, .13, .66, 0, [0, 0, 0]); },
  'butterfly-folding-dining-table'(k, c, id) { const w = wood(id); k.slab(oval(1.4, .8, 2.25), .024, .008, w, .716).box(.3, .09, .6, w, 0, .62, 0); for (const x of [-.13, .13, -.36, .36]) { const z = Math.abs(x) > .2 ? .24 : .27; for (const s of Math.abs(x) > .2 ? [Math.sign(x)] : [-1, 1]) k.box(.034, .7, .034, w, x, .01, s * z); } k.box(.28, .03, .025, w, 0, .1, .27).box(.28, .03, .025, w, 0, .1, -.27).box(.026, .03, .5, w, 0, .3, 0); for (const s of [-1, 1]) k.bar([s * .13, .12, 0], [s * .36, .12, s * .24], .024, .024, w).bar([s * .13, .66, 0], [s * .36, .66, s * .24], .024, .024, w).box(.004, .001, .78, M.brass(), s * .16, .7401, 0, 0); },
  'alcove-wall-desk'(k, c, id) {
    const w = wood(id); // drawn open, hung on the wall: back at z = 0
    k.box(.9, .62, .02, w, 0, 0, .01).box(.9, .02, .2, w, 0, .6, .1).box(.02, .62, .2, w, -.44, 0, .1).box(.02, .62, .2, w, .44, 0, .1).box(.88, .018, .19, w, 0, .36, .1).box(.018, .24, .19, w, -.1, .37, .1).box(.9, .022, .62, w, 0, 0, .31);
    ['#2d2a27', '#efe8da', '#7d5f31', '#d9cdb9', '#1c342b'].forEach((q, i) => k.box(.028, .17 + (i % 3) * .015, .12, M.matte(q), -.38 + i * .032, .378, .09, .002)); vase.gourd(k, celadon(), .2, .378, .1, .62);
    for (const s of [-1, 1]) k.stick([s * .43, .34, .19], [s * .43, .02, .56], .003, M.brass()); k.box(.24, .012, .17, M.matte('#efe8da'), .14, .022, .38, .002);
  },
  'levitate-lift-top-table'(k, c, id) { const w = wood(id); k.box(1.15, .27, .62, w, 0, .115, 0, .01).box(.57, .022, .62, M.stone(id === 'ebony' ? 'nero' : 'calacatta'), -.288, .386, 0, .005).box(.57, .022, .62, M.stone(id === 'ebony' ? 'nero' : 'calacatta'), .288, .386, 0, .005); legs4(k, .96, .44, .12, M.brass(), .015, .03, .009); },
  'moongate-console'(k, c, id) {
    const w = wood(id), s = new THREE.Shape(); s.moveTo(-.4, 0).lineTo(.4, 0).lineTo(.4, .66).lineTo(-.4, .66).closePath(); const h = new THREE.Path(); h.absarc(0, .34, .29, 0, Math.PI * 2); s.holes.push(h);
    k.box(1.4, .04, .38, w, 0, .78, 0, .008).box(.045, .78, .36, w, -.65, 0, 0).box(.045, .78, .36, w, .65, 0, 0).panel(s, .03, w, [0, .09, 0]).ring(.292, .008, M.brass(), 0, .43, .016, [0, 0, 0]);
    for (const x of [-.52, .52]) k.box(.028, .74, .05, w, x, .04, 0); k.box(1.28, .035, .05, w, 0, .055, 0).box(1.28, .035, .05, w, 0, .745, 0);
  },
  'nomad-folding-tray-table'(k, c, id) { const w = wood(id); k.box(.62, .014, .44, w, 0, .49, 0); for (const s of [-1, 1]) { k.box(.62, .05, .014, w, 0, .49, s * .213).box(.014, .05, .44, w, s * .303, .49, 0).tube([[s * .303, .54, -.05], [s * .303, .57, -.045], [s * .303, .57, .045], [s * .303, .54, .05]], .005, M.brass()); k.bar([-.24, 0, s * .17], [.22, .49, s * .17], .026, .02, w).bar([.24, 0, s * .14], [-.22, .49, s * .14], .026, .02, w); } k.box(.022, .02, .34, w, -.23, .015, 0).box(.022, .02, .28, w, .23, .015, 0); },
  'trio-nesting-stools'(k, c, id) { [[.46, .46, .34, id === 'lacquer' ? M.lacquer('#6b1f18') : wood('walnut'), 0], [.39, .4, .3, wood('oak'), .05], [.32, .34, .26, M.lacquer('#25231f'), .1]].forEach(([w, h, d, m, z]) => { k.box(w, .03, d, m, 0, h - .03, z).box(.03, h - .03, d, m, -w / 2 + .015, 0, z).box(.03, h - .03, d, m, w / 2 - .015, 0, z); }); },
  'duobao-curio-shelf'(k, c, id) {
    const w = wood(id), H = (x, y, l) => k.box(l, .022, .33, w, x, y, 0), W = (x, y, h) => k.box(.022, h, .33, w, x, y, 0);
    W(-.514, 0, 1.9); W(.514, 0, 1.9); H(0, .06, 1.03); H(0, 1.878, 1.05); H(0, .42, 1.03); H(-.2, .98, .62); H(.31, .78, .4); H(.2, 1.36, .62); H(-.33, 1.52, .36); H(0, 1.15, 1.03); W(-.1, .42, .56); W(.12, .78, .37); W(-.14, 1.36, .52); W(.18, 1.36, .52); W(-.16, 1.15, .22);
    k.box(.5, .33, .018, w, -.254, .085, .155).box(.5, .33, .018, w, .254, .085, .155).stick([-.03, .2, .172], [-.03, .32, .172], .004, M.brass()).stick([.03, .2, .172], [.03, .32, .172], .004, M.brass());
    vase.round(k, cream(), -.3, .442, 0, .75); vase.bottle(k, celadon(), .3, .442, 0, .68); vase.gourd(k, rustC(), .32, .802, 0, .92); vase.round(k, cream(), -.33, 1.172, 0, .8); vase.gourd(k, cream(), -.33, 1.542, 0, .9); vase.round(k, celadon(), .02, 1.382, 0, .62);
    k.turn([[0, 0], [.04, 0], [.05, .02], [.11, .07], [.1, .07], [.04, .025]], M.ceramic('#2e4437'), .33, 1.382, 0).turn([[0, 0], [.04, 0], [.05, .02], [.12, .06], [.11, .06], [.04, .025]], cream(), .14, 1.172, 0);
    ['#efe8da', '#7d5f31', '#2d2a27', '#9b4a2f'].forEach((q, i) => k.box(.028, .2 - (i % 2) * .02, .14, M.matte(q), .36 + i * .03, 1.6, 0, .002)); k.box(.32, .018, .3, w, .35, 1.582, 0);
  },
  'mountain-moon-screen'(k, c, id) {
    const m = M.lacquer(id === 'oxblood' ? '#5a1c18' : '#1f3229'), e = M.matte('#191715'), b = M.brass(), a = 24 * D;
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, x = -.63 + i * .42, T = [x, 0, 0], ry = s * a, q = (lx, lz) => [x + Math.cos(ry) * lx + Math.sin(ry) * lz, -Math.sin(ry) * lx + Math.cos(ry) * lz];
      k.put(new THREE.BoxGeometry(.4, 1.72, .014), m, [x, .92, 0], [0, ry, 0]); for (const l of [-.205, .205]) { const [px, pz] = q(l, 0); k.box(.024, 1.8, .028, e, px, 0, pz, .003, [0, ry, 0]); } for (const y of [.04, 1.77]) k.box(.41, .024, .026, e, x, y, 0, .003, [0, ry, 0]);
      for (const [y0, am] of [[.62, .06], [.52, .045]]) k.tube(Array.from({ length: 9 }, (_, j) => { const u = -.19 + j * .0475, [px, pz] = q(u, .009); return [px, y0 + am * Math.sin((x + u) * 6 + y0 * 9), pz]; }), .0028, b, false, 24);
      if (i === 2) { const [px, pz] = q(.02, .01); k.ring(.14, .003, b, px, 1.36, pz, [0, ry, 0]); } }
  },
  'eclipse-brass-mirror'(k, c, id) { const b = id === 'bronze' ? M.bronze() : M.brass(); k.put(new THREE.CircleGeometry(.43, 72), M.mirror(), [0, .5, .036], [0, 0, 0], 'keep').ring(.435, .014, b, 0, .5, .03, [0, 0, 0]).put(new THREE.TorusGeometry(.485, .007, 10, 80, 3.9), b, [.035, .525, .03], [0, 0, -.9]).box(.34, .035, .1, wood('walnut'), -.02, .03, .05); },
  'paper-column-lamp'(k, c, id) {
    const w = wood(id), h = 1.42; for (const x of [-.115, .115]) for (const z of [-.115, .115]) k.box(.016, h, .016, w, x, 0, z, .002);
    for (const y of [.18, .5, .96, h - .016]) for (const s of [-1, 1]) k.box(.24, .014, .014, w, 0, y, s * .115, .002).box(.014, .014, .24, w, s * .115, y, 0, .002);
    for (let i = 1; i < 5; i++) for (const s of [-1, 1]) k.box(.008, .46, .008, w, -.115 + i * .046, .5, s * .118, .001).box(.008, .46, .008, w, s * .118, .5, -.115 + i * .046, .001);
    k.box(.212, 1.22, .212, M.glow('#f6ead2'), 0, .19, 0, .004).light(0, 1.1, 0, 1);
  },
  'opal-glass-lamp'(k, c) { k.disc(.075, .02, .008, M.chrome()).ball(.105, M.glass(), 0, .015, 0, .95).cyl(.012, .012, .2, M.chrome(), 0, .02, 0).cyl(.03, .04, .03, M.chrome(), 0, .2, 0).cyl(.15, .15, .24, M.glow('#8b6f55'), 0, .24, 0, 48).light(0, .4, 0, .7); },
  'moonlit-vase-trio'(k) { vase.round(k, cream(), -.13, 0, 0, .88); vase.bottle(k, celadon(), .09, 0, -.04, .95); vase.gourd(k, rustC(), .23, 0, .05, .75); },

  // Planning pieces: not in the shop, there so that a room can be laid out properly
  'own-bed-king'(k, c) { bed(k, c, 1.83); },
  'own-bed-single'(k, c) { bed(k, c, .96); },
  'own-nightstand'(k, c, id) { const w = wood(id); k.box(.48, .38, .4, w, 0, .14, 0, .008).box(.45, .16, .012, w, 0, .165, .2).box(.45, .16, .012, w, 0, .335, .2); for (const y of [.25, .42]) k.ball(.012, M.brass(), 0, y - .01, .212); legs4(k, .36, .28, .15, w, .017, .02); },
  'own-wardrobe'(k, c, id) { const w = wood(id); k.box(1.6, 2.02, .6, w, 0, .08, 0, .008).box(1.5, .08, .5, M.matte('#2a241f'), 0, 0, 0); for (let i = 0; i < 4; i++) { const x = -.6 + i * .4; k.box(.39, 1.96, .02, w, x, .11, .3, .004); for (let j = 0; j < 9; j++) k.cap(.018, 1.9, w, [x - .165 + j * .041, 1.09, .312]); } for (const x of [-.42, -.38, .38, .42]) k.stick([x, 1, .336], [x, 1.24, .336], .006, M.brass()); },
  'own-dresser'(k, c, id) { const w = wood(id); k.box(1.3, .6, .46, w, 0, .17, 0, .008); for (const x of [-.32, .32]) for (let i = 0; i < 3; i++) k.box(.61, .175, .014, w, x, .19 + i * .19, .23).ball(.012, M.brass(), x, .27 + i * .19, .244); legs4(k, 1.1, .32, .18, w, .02, .03); },
  'own-tv-unit'(k, c, id) { const w = wood(id); k.box(1.8, .34, .42, w, 0, .12, 0, .008); for (let i = 0; i < 3; i++) k.box(.58, .3, .014, w, -.595 + i * .595, .14, .21); legs4(k, 1.6, .3, .13, w, .017, .02); k.box(1.23, .71, .035, M.lacquer('#121212'), 0, .52, -.05, .008).box(.4, .02, .2, M.steel(), 0, .46, -.05).box(.06, .08, .03, M.steel(), 0, .46, -.06); },
  'own-rug'(k, c) { rug(k, c, 2.8, 2.0); },
  'own-rug-small'(k, c) { rug(k, c, 1.8, 1.2); },
  'own-rug-round'(k, c) { k.disc(1, .014, .006, M.rug(c)); for (const r of [.62, .9]) k.ring(r, .006, M.rug('#cdbfa8'), 0, .012, 0); },
  'own-plant'(k) {
    k.turn([[0, 0], [.13, 0], [.19, .1], [.21, .24], [.19, .34], [.17, .34], [.18, .24], [0, .3]], M.ceramic('#d8cbb6')).disc(.17, .02, .005, M.matte('#3a2c21'), 0, .29, 0);
    let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 24; i++) { const a = i * 2.4 + r() * .4, L = .32 + r() * .5, H = .34 + r() * .62, tip = [Math.cos(a) * L * .75, .3 + H, Math.sin(a) * L * .75]; k.tube([[0, .28, 0], [tip[0] * .35, .3 + H * .62, tip[2] * .35], tip], .005, M.leaf(), false, 8); leaf(k, tip, a, .2 + r() * .13, -.35 - r() * .55); }
  },
  'own-pendant'(k) { k.ball(.19, M.glow('#fbf1dc'), 0, 0, 0, .94).stick([0, .35, 0], [0, 1.0, 0], .003, M.steel()).cyl(.05, .05, .02, M.steel(), 0, 1, 0).light(0, .1, 0, 1.15); },
  'own-art'(k) { for (const s of [0, 1]) k.box(.5, .66, .025, wood('oak'), s * .62 - .31, 0, .013).put(new THREE.PlaneGeometry(.44, .6), M.art(s), [s * .62 - .31, .33, .0275], [0, 0, 0], 'keep'); },
  'own-window'(k) {
    const w = wood('oak'), L = M.sheer('#efe7d8'); k.box(1.24, 1.3, .01, M.sky(), 0, .16, .008, .001);
    for (const x of [-.62, 0, .62]) k.box(.05, 1.36, .05, w, x, .13, .025); for (const y of [.12, 1.44]) k.box(1.29, .05, .055, w, 0, y, .028); k.box(1.24, .03, .03, w, 0, 1.06, .02).box(1.4, .03, .1, w, 0, .09, .05);
    k.stick([-1.02, 1.62, .1], [1.02, 1.62, .1], .014, w).ball(.026, w, -1.03, 1.595, .1).ball(.026, w, 1.03, 1.595, .1);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.put(new THREE.CylinderGeometry(.026, .036, 1.6, 10), L, [s * (.68 + i * .046), .82, .1 + (i % 2) * .018]);
  },
  'own-door'(k, c, id) { const w = wood(id); k.box(.9, 2.05, .035, w, 0, 0, .02).box(.05, 2.1, .06, w, -.475, 0, .03).box(.05, 2.1, .06, w, .475, 0, .03).box(1, .05, .06, w, 0, 2.05, .03); for (const [y, h] of [[.15, .75], [1.02, .88]]) k.box(.62, h, .015, w, 0, y, .042); k.stick([.36, .98, .075], [.26, .98, .075], .009, M.brass()).stick([.36, .98, .03], [.36, .98, .078], .009, M.brass()); },
};
function bed(k, c, w) {
  const f = M.linen(c), wd = wood('oak'), sheet = M.linen('#f1ece2'), L = 2.0;
  k.box(w + .1, .16, L + .06, f, 0, .13, .04, .04).box(w + .12, 1.0, .12, f, 0, .05, -L / 2 - .03, .055); legs4(k, w - .1, L - .2, .14, wd, .022, 0);
  const n = w > 1.2 ? 4 : 2; for (let i = 0; i < n; i++) k.cush((w + .06) / n, .6, .09, f, -(w + .06) / 2 + (i + .5) * (w + .06) / n, .46, -L / 2 + .045, [0, 0, 0], .12, .5);
  k.box(w, .22, L - .04, sheet, 0, .27, .05, .07).cush(w + .09, .13, L * .66, sheet, 0, .42, .36, [0, 0, 0], .09, .36).cush(w + .12, .1, .6, M.linen('#b79a78'), 0, .51, .6, [0, 0, 0], .08, .34);
  const m = w > 1.2 ? [-w / 4, w / 4] : [0]; for (const x of m) k.cush(.7 * Math.min(1, w / 1.1), .19, .44, sheet, x, .52, -.62, [48 * D, 0, 0], .28, .7).cush(.5, .16, .32, M.linen(c), x, .53, -.45, [54 * D, 0, 0], .3, .75);
}
function rug(k, c, w, d) { k.box(w, .014, d, M.rug(c), 0, 0, 0, .005); const e = M.rug('#cdbfa8'); for (const s of [-1, 1]) k.box(w - .2, .003, .03, e, 0, .0125, s * (d / 2 - .12), .001).box(.03, .003, d - .21, e, s * (w / 2 - .12), .0125, 0, .001); }
function leaf(k, p, a, L, droop) {
  const s = new THREE.Shape(); s.moveTo(0, -L * .12).bezierCurveTo(L * .5, -L * .2, L * .48, L * .5, 0, L).bezierCurveTo(-L * .48, L * .5, -L * .5, -L * .2, 0, -L * .12);
  const g = new THREE.ShapeGeometry(s, 8), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) / L; q.setZ(i, -y * y * L * .35 - Math.abs(q.getX(i)) * -.25); } g.computeVertexNormals();
  k.put(g, M.leaf(), p, [Math.PI / 2 + droop, Math.PI / 2 - a, 0]);
}
const done = new Map();
export const hasModel = (slug) => slug in P;
export function model(slug, colour, dim) {
  const key = slug + '|' + (colour?.id ?? '');
  if (!done.has(key)) { const k = new Kit(); P[slug](k, colour?.hex ?? '#d9cdb9', colour?.id ?? 'walnut'); done.set(key, k.done(dim ?? (slug === 'own-plant' ? [1.02, 1.3, .92] : null))); }
  const src = done.get(key), g = src.clone(); g.userData = { lights: src.userData.lights, size: src.userData.size }; return g;
}
