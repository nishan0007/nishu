// What each piece is, how it behaves in a room, and the starting rooms.
export const FT = 0.3048, CEILING = 2.6;

const c = (id, name, hex) => ({ id, name, hex });
const woods = [c('oak', 'Oak', '#C39B66'), c('walnut', 'Walnut', '#6D4A31'), c('ebony', 'Ebony', '#1F1A17')];
const cloths = [c('oat', 'Oat', '#CFC2AA'), c('sage', 'Sage', '#8f9a82'), c('clay', 'Clay', '#9C6A4E'), c('charcoal', 'Charcoal', '#4A4643')];
const rugs = [c('natural', 'Natural', '#d2c6b0'), c('grey', 'Dove grey', '#a19c93'), c('rust', 'Rust', '#8E3420'), c('pine', 'Pine', '#2a473c')];
// These are not sold in the shop. They let a room be planned around things people already have.
export const OWN = [
  ['own-bed-king', 'King bed', '6 × 6½ ft mattress', cloths, 'beds'], ['own-bed-single', 'Single bed', '3 × 6½ ft mattress', cloths, 'beds'],
  ['own-nightstand', 'Bedside table', 'Two drawers', woods, 'beds storage'], ['own-wardrobe', 'Wardrobe', 'Four doors', woods, 'beds storage'],
  ['own-dresser', 'Dresser', 'Six drawers', woods, 'beds storage'], ['own-tv-unit', 'TV unit', 'With 55 inch TV', woods, 'storage'],
  ['own-pendant', 'Pendant light', 'Hangs from the ceiling', null, 'lighting'], ['own-rug', 'Large rug', '9 × 6½ ft', rugs, 'decor'],
  ['own-rug-small', 'Small rug', '6 × 4 ft', rugs, 'decor'], ['own-rug-round', 'Round rug', '6½ ft across', rugs, 'decor'],
  ['own-plant', 'Large plant', 'In a clay pot', null, 'decor'], ['own-art', 'Pair of prints', 'Hangs on a wall', null, 'decor'],
  ['own-window', 'Window', 'With curtains', null, 'openings'], ['own-door', 'Door', 'Panelled', woods, 'openings'],
].map(([slug, name, kind, colours, groups]) => ({ slug, name, kind, colours: colours ?? [c('natural', '', '#d9cdb9')], groups: groups.split(' '), own: true }));

const on = (list) => { const s = new Set(list.split(' ')); return (x) => s.has(x); };
export const isTop = on('opal-glass-lamp moonlit-vase-trio');
export const isRug = (s) => s.startsWith('own-rug');
export const isCeiling = on('own-pendant');
export const hang = { 'alcove-wall-desk': 0.72, 'eclipse-brass-mirror': 1.0, 'own-art': 1.15, 'own-window': 0.52, 'own-door': 0 };
export const isWall = (s) => s in hang;
export const surface = { 'monolith-marble-dining-table': .75, 'colonnade-oval-dining-table': .75, 'ridge-walnut-dining-table': .75, 'butterfly-folding-dining-table': .74, 'orbit-nesting-coffee-tables': .37, 'terra-travertine-coffee-table': .35, 'crane-side-table': .55, 'levitate-lift-top-table': .41, 'moongate-console': .82, 'nomad-folding-tray-table': .47, 'trio-nesting-stools': .46, 'own-nightstand': .52, 'own-dresser': .77 };
const tucks = on('lune-barrel-dining-chair kerala-cane-dining-chair arc-boucle-dining-chair magistrate-yokeback-chair quanyi-horseshoe-chair fan-folding-chair halo-counter-stool peacock-tufted-chair plume-velvet-ottoman trio-nesting-stools');
const tall = on('monolith-marble-dining-table colonnade-oval-dining-table ridge-walnut-dining-table butterfly-folding-dining-table moongate-console');
export const mayOverlap = (a, b) => (tucks(a) && tall(b)) || (tucks(b) && tall(a));
export const hugsWall = on('jade-channel-sofa shan-modular-sofa suzhou-walnut-sofa cloud-l-sectional yun-sofa-bed hangzhou-daybed moongate-console duobao-curio-shelf mountain-moon-screen own-bed-king own-bed-single own-nightstand own-wardrobe own-dresser own-tv-unit');

export const GROUPS = [['all', 'Everything'], ['beds', 'Beds'], ['sofas', 'Sofas'], ['chairs', 'Chairs'], ['tables', 'Tables'], ['lighting', 'Lighting'], ['storage', 'Storage'], ['decor', 'Decor'], ['openings', 'Doors and windows']];
export function groupsOf(p) {
  if (p.own) return p.groups;
  const g = [], s = p.slug, k = p.categories;
  if (s === 'yun-sofa-bed' || s === 'hangzhou-daybed') g.push('beds');
  if (k.includes('sofas') || s === 'hangzhou-daybed') g.push('sofas');
  if (k.includes('chairs') || /pouf|ottoman|stools/.test(s)) g.push('chairs');
  if (k.includes('tables')) g.push('tables');
  if (s.includes('lamp')) g.push('lighting');
  if (/shelf|console|desk|lift-top/.test(s)) g.push('storage');
  if (/screen|mirror|vase/.test(s)) g.push('decor');
  return g;
}

// [piece, colour, x, z, turn] on the floor. On a wall: [piece, colour, wall, distance along it, height]
const R = (name, w, d, wall, floor, items) => ({ name, w: w * FT, d: d * FT, wall, floor, items: items.map(([slug, c, a, b, r]) => typeof a === 'string' ? { slug, c, wall: a, u: b, y: r } : { slug, c, x: a, z: b, r: r ?? 0 }) });
export const ROOMS = {
  living: R('Living room', 16, 14, 'plaster', 'oak', [
    ['own-rug', 'natural', .15, .1], ['jade-channel-sofa', 'emerald', .15, -1.62], ['orbit-nesting-coffee-tables', 'calacatta', .1, .02], ['moonlit-vase-trio', 'mixed', -.13, .12],
    ['scallop-lounge-chair', 'rust', -1.62, .62, 78], ['bao-boucle-armchair', 'ivory', 1.55, 1.2, -140], ['paper-column-lamp', 'ebony', 1.75, -1.82], ['own-plant', 'natural', -1.72, -1.42],
    ['eclipse-brass-mirror', 'brass', 'n', .15, 1.12], ['own-window', 'natural', 'w', .35, .52], ['plume-velvet-ottoman', 'ochre', -1.0, 1.55]]),
  hall: R('Hall', 20, 16, 'ivory', 'marble', [
    ['own-rug', 'grey', -.35, -.35], ['cloud-l-sectional', 'stone', -.45, -1.55], ['terra-travertine-coffee-table', 'natural', -.75, -.02], ['sloane-sling-chair', 'tan', 1.55, .55, -75],
    ['duobao-curio-shelf', 'walnut', 1.85, -2.26], ['hangzhou-daybed', 'natural', -.4, 1.75, 180], ['paper-column-lamp', 'oak', -2.35, -2.1], ['moongate-console', 'walnut', -2.84, 1.35, 90],
    ['opal-glass-lamp', 'smoke', -2.84, 1.05], ['own-window', 'natural', 'w', -.55, .52], ['own-art', 'natural', 'n', -.75, 1.2], ['own-plant', 'natural', 2.45, -1.35]]),
  bedroom: R('Bedroom', 15, 14, 'sand', 'oak', [
    ['own-rug', 'natural', -.1, .15], ['own-bed-king', 'oat', -.1, -1.03], ['own-nightstand', 'walnut', -1.4, -1.9], ['own-nightstand', 'walnut', 1.2, -1.9], ['opal-glass-lamp', 'smoke', -1.4, -1.92], ['opal-glass-lamp', 'smoke', 1.2, -1.92],
    ['own-art', 'natural', 'n', -.1, 1.35], ['own-window', 'natural', 'w', -.5, .52], ['moongate-console', 'walnut', -2.09, 1.15, 90], ['eclipse-brass-mirror', 'brass', 'w', 1.15, 1.02],
    ['moonlit-vase-trio', 'mixed', -2.09, 1.4, 90], ['scallop-lounge-chair', 'blush', 1.6, .75, -28], ['plume-velvet-ottoman', 'emerald', -.5, .5], ['plume-velvet-ottoman', 'emerald', .3, .5], ['own-plant', 'natural', 1.72, -1.05]]),
  dining: R('Dining room', 16, 13, 'sage', 'walnut', [
    ['own-rug', 'natural', 0, .1], ['colonnade-oval-dining-table', 'oak', 0, .1], ['moonlit-vase-trio', 'mixed', 0, .1], ['own-pendant', 'natural', -.45, .1], ['own-pendant', 'natural', .45, .1],
    ...[-.62, 0, .62].flatMap((x) => [['lune-barrel-dining-chair', 'champagne', x, -.58, 0], ['lune-barrel-dining-chair', 'champagne', x, .78, 180]]),
    ['duobao-curio-shelf', 'walnut', 1.55, -1.81], ['own-window', 'natural', 'n', -.75, .52], ['moongate-console', 'walnut', -2.24, .2, 90], ['eclipse-brass-mirror', 'brass', 'w', .2, 1.02], ['own-plant', 'natural', -1.85, -1.4]]),
  empty: R('Empty room', 14, 12, 'plaster', 'oak', []),
};
