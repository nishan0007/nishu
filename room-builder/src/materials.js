// Materials and small painted textures. Everything is drawn in code, so there is nothing to download.
import * as THREE from 'three';

const cache = new Map();
const memo = (k, f) => (cache.has(k) || cache.set(k, f()), cache.get(k));

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

function canvas(size, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const shade = (hex, k) => '#' + new THREE.Color(hex).offsetHSL(0, 0, k).getHexString();

const grain = (hex, seed = 7) => canvas(512, (g, n) => {
  const r = rng(seed);
  g.fillStyle = hex; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 260; i++) {
    const x = r() * n, w = 0.6 + r() * 3.4, amp = 2 + r() * 7, ph = r() * 6.28;
    g.strokeStyle = shade(hex, (r() - 0.55) * 0.13); g.globalAlpha = 0.16 + r() * 0.32; g.lineWidth = w;
    for (const o of [-n, 0, n]) {
      g.beginPath();
      for (let y = 0; y <= n; y += 16) g.lineTo(x + o + Math.sin((y / n) * 6.283 + ph) * amp, y);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
});

const veins = (base, vein, soft, seed) => canvas(1024, (g, n) => {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 70; i++) {
    const x = r() * n, y = r() * n, s = 60 + r() * 190, q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, soft); q.addColorStop(1, 'transparent'); g.globalAlpha = 0.12; g.fillStyle = q; g.fillRect(0, 0, n, n);
  }
  for (let i = 0; i < 24; i++) {
    let x = r() * n, y = r() * n, a = 0.6 + (r() - 0.5) * 0.9; const w = r() < 0.25 ? 4.5 : 1.3;
    g.strokeStyle = vein; g.lineCap = 'round';
    for (let k = 0; k < 70; k++) {
      const nx = x + Math.cos(a) * 13, ny = y + Math.sin(a) * 13; a += (r() - 0.5) * 0.55;
      g.globalAlpha = 0.12 + r() * 0.4; g.lineWidth = w * (0.4 + r());
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny;
    }
  }
  g.globalAlpha = 1;
});

const bumps = {
  boucle: () => canvas(512, (g, n) => {
    const r = rng(3); g.fillStyle = '#555'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 5200; i++) {
      const v = 90 + r() * 165 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 2.4;
      const x = r() * n, y = r() * n; g.beginPath(); g.arc(x, y, 2 + r() * 4, r() * 6, r() * 6 + 3.6); g.stroke();
    }
  }, false),
  linen: () => canvas(256, (g, n) => {
    const r = rng(5); g.fillStyle = '#777'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < n; i += 4) for (const v of [0, 1]) {
      const c = 90 + r() * 130 | 0; g.fillStyle = `rgba(${c},${c},${c},.55)`; v ? g.fillRect(i, 0, 2.5, n) : g.fillRect(0, i, n, 2.5);
    }
  }, false),
  leather: () => canvas(256, (g, n) => {
    const r = rng(9); g.fillStyle = '#999'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) { const c = 100 + r() * 120 | 0; g.fillStyle = `rgba(${c},${c},${c},.5)`; g.beginPath(); g.arc(r() * n, r() * n, 1 + r() * 2.6, 0, 7); g.fill(); }
  }, false),
};
const bump = (k, rep) => memo(`bump-${k}-${rep}`, () => { const t = bumps[k](); t.repeat.set(rep, rep); return t; });

export const WOOD = { walnut: '#6d4a31', oak: '#c79d69', ebony: '#2c2521', natural: '#6d4a31', pale: '#d9b98c', lacquer: '#6d4a31' };

const std = (o) => new THREE.MeshStandardMaterial(o);
export const M = {
  wood: (id = 'walnut') => memo('wood-' + id, () => std({ map: grain(WOOD[id] ?? id), roughness: 0.52 })),
  velvet: (hex) => memo('velvet-' + hex, () => new THREE.MeshPhysicalMaterial({
    color: hex, roughness: 0.82, sheen: 0.55, sheenRoughness: 0.42, sheenColor: new THREE.Color(hex).lerp(new THREE.Color('#fff'), 0.3) })),
  boucle: (hex) => memo('boucle-' + hex, () => std({ color: hex, roughness: 1, bumpMap: bump('boucle', 3.2), bumpScale: 3.2 })),
  linen: (hex) => memo('linen-' + hex, () => std({ color: hex, roughness: 0.96, bumpMap: bump('linen', 5), bumpScale: 0.9 })),
  leather: (hex) => memo('leather-' + hex, () => std({ color: hex, roughness: 0.42, bumpMap: bump('leather', 6), bumpScale: 0.5 })),
  silk: (hex) => memo('silk-' + hex, () => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.42, sheen: 0.5, sheenRoughness: 0.3, sheenColor: '#c9708c' })),
  brass: () => memo('brass', () => std({ color: '#c39a58', metalness: 1, roughness: 0.3 })),
  bronze: () => memo('bronze', () => std({ color: '#6d5136', metalness: 1, roughness: 0.38 })),
  steel: () => memo('steel', () => std({ color: '#1f1f1e', metalness: 0.7, roughness: 0.42 })),
  chrome: () => memo('chrome', () => std({ color: '#d8d6d2', metalness: 1, roughness: 0.12 })),
  lacquer: (hex) => memo('lacquer-' + hex, () => std({ color: hex, roughness: 0.24 })),
  matte: (hex) => memo('matte-' + hex, () => std({ color: hex, roughness: 0.9 })),
  ceramic: (hex) => memo('ceramic-' + hex, () => std({ color: hex, roughness: 0.34 })),
  mirror: () => memo('mirror', () => std({ metalness: 0.35, roughness: 0.12, envMapIntensity: 1.2, map: canvas(256, (g, n) => {
    const q = g.createLinearGradient(0, 0, n, n); [['#cfcdc6', 0], ['#dfddd6', 0.38], ['#f6f4ee', 0.42], ['#f1efe8', 0.56], ['#d6d3cc', 0.6], ['#c4c1b9', 1]].forEach(([c, o]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, n, n);
  }) })),
  glass: () => memo('glass', () => new THREE.MeshPhysicalMaterial({ color: '#f4f6f4', roughness: 0.04, transparent: true, opacity: 0.26, envMapIntensity: 2 })),
  stone: (id) => memo('stone-' + id, () => std({ roughness: id === 'natural' || id === 'ash' ? 0.7 : 0.24, map: {
    calacatta: () => veins('#efece6', '#8d8982', '#b9b4aa', 11), nero: () => veins('#1d1c1b', '#c9c2b6', '#3a3836', 23),
    verde: () => veins('#1f4433', '#9dbda9', '#12291f', 31), natural: () => veins('#d9cbb4', '#b7a282', '#eee3cf', 41), ash: () => veins('#b3aca1', '#8e867a', '#cbc5ba', 43),
  }[id]() })),
  // glowing parts: brightness is switched by the scene when evening comes
  glow: (hex) => memo('glow-' + hex, () => { const m = std({ color: hex, roughness: 0.9, emissive: '#ffcf8f', emissiveIntensity: 0.12 }); m.userData.glow = true; return m; }),
  sky: () => memo('sky', () => { const m = new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false }); m.userData.sky = true; return m; }),
  sheer: (hex) => memo('sheer-' + hex, () => std({ color: hex, roughness: 1, side: THREE.DoubleSide })),
  leaf: () => memo('leaf', () => std({ color: '#4c6a3f', roughness: 0.55, side: THREE.DoubleSide })),
  cane: () => memo('cane', () => { const t = canvas(128, (g, n) => {
    g.clearRect(0, 0, n, n); g.strokeStyle = '#d8b889'; g.lineWidth = 5;
    for (let i = 0; i <= n; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, n); g.moveTo(0, i); g.lineTo(n, i); g.stroke(); }
    g.lineWidth = 3; for (let i = -n; i <= n; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + n, n); g.moveTo(i + n, 0); g.lineTo(i, n); g.stroke(); }
  }); t.repeat.set(12, 12); return std({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }); }),
  rug: (hex) => memo('rug-' + hex, () => std({ color: hex, roughness: 1, bumpMap: bump('boucle', 2.6), bumpScale: 4 })),
  art: (k) => memo('art-' + k, () => std({ roughness: 0.95, map: canvas(512, (g, n) => {
    g.fillStyle = '#efe6d6'; g.fillRect(0, 0, n, n);
    const sun = k ? '#b2562f' : '#b08d57'; g.fillStyle = sun; g.beginPath(); g.arc(n * (k ? 0.62 : 0.4), n * 0.36, n * 0.13, 0, 7); g.fill();
    [['#a9a48f', 0.52], ['#6f7a67', 0.64], ['#2a473c', 0.78]].forEach(([c, y], i) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, n);
      for (let x = 0; x <= n; x += 8) g.lineTo(x, n * (y + 0.06 * Math.sin(x / n * (3 + i) + i * 2 + k * 1.7)));
      g.lineTo(n, n); g.fill();
    });
  }) })),
};

export const FLOORS = [
  { id: 'oak', name: 'Oak boards', edge: '#c9a06d', chip: '#cfa877' },
  { id: 'walnut', name: 'Walnut boards', edge: '#6e472d', chip: '#7a5034' },
  { id: 'marble', name: 'White marble', edge: '#ddd8ce', chip: '#ece8e0' },
  { id: 'kota', name: 'Kota stone', edge: '#6f7a70', chip: '#7f8a7e' },
  { id: 'terracotta', name: 'Terracotta tile', edge: '#a4603f', chip: '#b56d4a' },
];
export const WALLS = [
  { id: 'plaster', name: 'Plaster', hex: '#e3dcd2' }, { id: 'ivory', name: 'Ivory', hex: '#f3eee4' }, { id: 'sand', name: 'Sand', hex: '#cdb596' },
  { id: 'clay', name: 'Clay', hex: '#b9795a' }, { id: 'sage', name: 'Sage', hex: '#a3ab93' }, { id: 'pine', name: 'Pine', hex: '#2a473c' }, { id: 'dusk', name: 'Dusk blue', hex: '#5d7080' },
];

// Floors repeat every 2 metres
export const floorMat = (id) => memo('floor-' + id, () => {
  const boards = (hex) => canvas(1024, (g, n) => {
    const r = rng(17), rows = 12, h = n / rows, src = grain(hex, 13).image;
    for (let y = 0; y < rows; y++) {
      const off = r() * n;
      for (const [a, len] of [[off, n * 0.55], [off + n * 0.55, n * 0.45]]) for (const o of [0, -n]) {
        g.save(); g.beginPath(); g.rect(a + o, y * h, len, h); g.clip();
        g.translate(a + o, y * h); g.rotate(-Math.PI / 2); g.translate(-h * 2, 0); g.drawImage(src, 0, 0, n / 2, n * 0.6); g.restore();
        g.fillStyle = y * 7 % 3 ? 'rgba(255,240,215,.07)' : 'rgba(60,30,10,.09)'; if (len > n / 2) g.fillRect(a + o, y * h, len, h);
        g.fillStyle = 'rgba(50,28,12,.45)'; g.fillRect(a + o, y * h, 1.5, h);
      }
      g.fillStyle = 'rgba(50,28,12,.42)'; g.fillRect(0, y * h, n, 1.6);
    }
  });
  const tiles = (hexes, k, joint) => canvas(1024, (g, n) => {
    const r = rng(29), s = n / k;
    for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) {
      g.fillStyle = hexes[r() * hexes.length | 0]; g.fillRect(x * s, y * s, s, s);
      for (let i = 0; i < 26; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.04)'; g.beginPath(); g.ellipse((x + r()) * s, (y + r()) * s, r() * s * 0.2, r() * s * 0.1, r() * 3, 0, 7); g.fill(); }
      g.strokeStyle = joint; g.lineWidth = 3; g.strokeRect(x * s, y * s, s, s);
    }
  });
  const map = id === 'oak' ? boards(WOOD.oak) : id === 'walnut' ? boards('#6f4c34') : id === 'marble' ? veins('#efece6', '#a19c94', '#d4cfc6', 53)
    : id === 'kota' ? tiles(['#7f8a7e', '#78847a', '#868f82'], 4, '#5f695f') : tiles(['#b56d4a', '#ab6442', '#bd7854'], 7, '#8d5236');
  map.repeat.set(0.5, 0.5);
  return std({ map, roughness: id === 'marble' ? 0.28 : id === 'kota' ? 0.45 : 0.62 });
});
