// Manxetten (siqilgan reja): avenyular shimoldan janubga, ko'chalar g'arbdan sharqqa. Shimol = -z.
const AVES = ['10-avenyu', '9-avenyu', '8-avenyu', '7-avenyu', '6-avenyu', '5-avenyu', 'Park-avenyu', 'Leksington', '3-avenyu'];
const AVE_EN = ['10 Av', '9 Av', '8 Av', '7 Av', 'Av of Americas', '5 Av', 'Park Av', 'Lexington Av', '3 Av'];
const STS = [59, 57, 54, 52, 50, 48, 46, 44, 42, 40, 38, 36, 34];
const NI = 9, NJ = 13, AH = 11, SH = 7, SW = 5;
const AX = i => (i - 4) * 100, SZ = j => (j - 6) * 72;
const BOUND = { x0: AX(0) - AH - 13, x1: AX(8) + AH + 13, z0: SZ(0) - 208, z1: SZ(12) + 19 };

const TIMES = {
  sunset: { label: 'Shom', sun: [-.93, .27, .22], sunC: 0xffb070, sunI: 3, hs: 0xd9b4b0, hg: 0x8f6a58, hi: 1.75, top: 0x3b5f9e, mid: 0xe59a7a, hor: 0xffc07e, fog: 0xe8a57c, fd: .0016, win: .45, glow: 1, night: .3, exp: 1.12 },
  day: { label: 'Kun', sun: [-.45, .78, .44], sunC: 0xfff1da, sunI: 1.95, hs: 0xd3dfec, hg: 0x9a9186, hi: 1.6, top: 0x1f66c4, mid: 0x7fb4ea, hor: 0xcfe3f2, fog: 0xbcd6ea, fd: .00115, win: 0, glow: .8, night: 0, exp: .95 },
  night: { label: 'Tun', sun: [.4, .7, .5], sunC: 0x8fa8ff, sunI: .4, hs: 0x6470a4, hg: 0x6a5854, hi: 1.7, top: 0x050814, mid: 0x111a3a, hor: 0x3a3358, fog: 0x231f3c, fd: .0022, win: 1.15, glow: 1, night: 1, exp: 1.1 }
};

const City = { mats: {}, props: [], active: [], pois: [], parked: [], blocks: [] };

City.textures = function () {
  const N = 512, C = 64, fac = [];
  const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? rgb(0, 0, 0, a) : rgb(255, 255, 255, a); g.fillRect(rnd() * w, rnd() * h, rr(1, 4), rr(1, 3)); } };
  const glassPane = (g, x, y, w, h, c = [1, 1, 1]) => { const q = rr(.7, 1.25), t = g.createLinearGradient(x, y, x, y + h); t.addColorStop(0, rgb(92 * q * c[0], 116 * q * c[1], 138 * q * c[2])); t.addColorStop(1, rgb(38 * q * c[0], 48 * q * c[1], 60 * q * c[2])); g.fillStyle = t; g.fillRect(x, y, w, h); if (rnd() < .4) { g.fillStyle = rgb(225, 215, 195, .75); g.fillRect(x, y, w, h * rr(.2, .6)); } };
  const make = (wall, win, deco) => {
    const lit = []; const map = canvasTex(N, N, g => {
      g.fillStyle = wall; g.fillRect(0, 0, N, N); speck(g, N, N, 2600, .05); if (deco) deco(g, 0);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) for (const q of win(c, r)) { const [x, y, w, h] = q, X = c * C + x, Y = r * C + y; g.fillStyle = q[4] || rgb(20, 18, 18, .55); g.fillRect(X - 2, Y - 2, w + 4, h + 4); glassPane(g, X, Y, w, h, q[5]); lit.push([X, Y, w, h]); }
      if (deco) deco(g, 1);
    }, { repeat: true, aniso: 8 });
    const em = canvasTex(N, N, g => { g.fillStyle = '#000'; g.fillRect(0, 0, N, N); for (const [x, y, w, h] of lit) { if (rnd() < .4) { const k = rr(.45, 1), warm = rnd() < .8; g.fillStyle = warm ? rgb(255 * k, 196 * k, 112 * k) : rgb(190 * k, 215 * k, 255 * k); g.fillRect(x, y, w, h); g.fillStyle = rgb(0, 0, 0, .35); g.fillRect(x + w / 2 - 1, y, 2, h); } } }, { repeat: true });
    fac.push({ map, em });
  };
  const brickDeco = g => { g.fillStyle = rgb(0, 0, 0, .11); for (let y = 0; y < N; y += 8) g.fillRect(0, y, N, 1); };
  const lintel = (g, k) => { if (!k) return brickDeco(g); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = '#d8c8ae'; g.fillRect(c * C + 13, r * C + 7, 38, 6); g.fillRect(c * C + 13, r * C + 52, 38, 4); g.fillStyle = rgb(240, 236, 228, .9); g.fillRect(c * C + 17, r * C + 31, 30, 2); } };
  const escape = (g, k) => { lintel(g, k); if (!k) return; g.strokeStyle = '#191919'; for (const cx of [2, 6]) for (let r = 0; r < 8; r++) { const x = cx * C + 2, y = r * C; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 56); g.lineTo(x + 92, y + 56); g.stroke(); g.lineWidth = 1.5; g.strokeRect(x, y + 38, 92, 17); for (let i = 8; i < 92; i += 9) { g.beginPath(); g.moveTo(x + i, y + 38); g.lineTo(x + i, y + 56); g.stroke(); } g.lineWidth = 4; g.beginPath(); const f = r % 2; g.moveTo(x + (f ? 14 : 78), y + 56); g.lineTo(x + (f ? 74 : 18), y + 120); g.stroke(); } };
  make('#8e4632', () => [[17, 14, 30, 38]], lintel);
  make('#a2553a', () => [[17, 14, 30, 38]], escape);
  make('#cdbd9f', c => [[8, 12, 20, 42], [36, 12, 20, 42]], (g, k) => { if (k) for (let c = 0; c <= 8; c++) { g.fillStyle = rgb(255, 246, 226, .5); g.fillRect(c * C - 4, 0, 5, N); g.fillStyle = rgb(60, 44, 26, .3); g.fillRect(c * C + 1, 0, 3, N); } });
  make('#a99a86', () => [[14, 13, 36, 36]], (g, k) => { if (k) { g.fillStyle = rgb(70, 56, 42, .35); for (let r = 0; r < 8; r++) g.fillRect(0, r * C + 58, N, 3); } });
  make('#9fb0ba', () => [[2, 2, 28, 46, '#5c6a74'], [34, 2, 28, 46, '#5c6a74']], (g, k) => { if (k) { g.fillStyle = rgb(52, 74, 92, .85); for (let r = 0; r < 8; r++) g.fillRect(0, r * C + 51, N, 10); } });
  make('#3a332e', () => [[1, 12, 62, 38, '#1d1916']], (g, k) => { if (k) { g.fillStyle = '#554a40'; for (let c = 0; c < 16; c++) g.fillRect(c * 32, 0, 3, N); } });
  make('#d6d4cc', () => [[0, 18, 64, 28, '#8f8f8a']], (g, k) => { if (k) { g.fillStyle = rgb(90, 88, 80, .5); for (let r = 0; r < 8; r++) { g.fillRect(0, r * C + 62, N, 2); g.fillRect(0, r * C + 14, N, 2); } g.fillStyle = '#b9b7ae'; for (let c = 0; c < 8; c++) g.fillRect(c * C - 1, 0, 3, N); } });
  make('#87a39b', () => [[2, 2, 60, 58, '#3f5a55', [.62, 1.12, 1]]], (g, k) => { if (k) { g.fillStyle = rgb(210, 230, 224, .35); for (let r = 0; r < 8; r++) g.fillRect(0, r * C, N, 3); } });
  make('#6b3b2c', c => [[18, 10, 28, 40]], (g, k) => { if (!k) return brickDeco(g); for (let c = 0; c < 8; c++) { g.fillStyle = '#a98e6d'; g.fillRect(c * C - 5, 0, 10, N); for (let r = 0; r < 8; r++) { g.fillStyle = '#c4a57a'; g.fillRect(c * C + 18, r * C + 53, 28, 9); g.fillStyle = '#6b3b2c'; g.beginPath(); g.moveTo(c * C + 24, r * C + 60); g.lineTo(c * C + 32, r * C + 54); g.lineTo(c * C + 40, r * C + 60); g.fill(); } } });
  make('#7a5442', () => [[13, 16, 17, 38], [34, 16, 17, 38]], (g, k) => { if (!k) return brickDeco(g); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = '#a57f66'; g.beginPath(); g.arc(c * C + 32, r * C + 16, 23, Math.PI, 0); g.lineTo(c * C + 50, r * C + 16); g.arc(c * C + 32, r * C + 16, 17, 0, Math.PI, true); g.fill(); g.fillRect(c * C + 8, r * C + 56, 48, 5); } });
  // birinchi qavat do'konlari
  const SHOPS = [['DELI', '#c62828', '#fff'], ['PIZZA', '#1b7a3d', '#fff'], ['BAGELS', '#f2b705', '#222'], ['COFFEE', '#4a2b1c', '#ffe7c2'], ['BOOKS', '#173a5e', '#fff'], ['OSH & SOMSA', '#0a7fa8', '#fff'], ['DINER', '#d9d9d9', '#b3151b'], ['FLOWERS', '#6b2a6e', '#fff'], ['PHARMACY', '#fff', '#1565c0'], ['TAILOR', '#23231f', '#e7c873'], ['HOT DOGS', '#e0531f', '#fff'], ['LAUNDRY', '#4fb3d9', '#10293a'], ['JAZZ CLUB', '#14122b', '#ff5fa2'], ['MARKET', '#2f6b2c', '#fff'], ['BARBER', '#f5f5f5', '#c1121f'], ['HOTEL', '#5a1420', '#f3d999']];
  const shopDraw = em => (g, W, H) => {
    g.fillStyle = em ? '#000' : '#4a443d'; g.fillRect(0, 0, W, H);
    SHOPS.forEach(([t, bg, fg], i) => {
      const x = i * 128; if (!em) { g.fillStyle = ['#5a5148', '#6d5a4b', '#3d4147', '#77695a'][i % 4]; g.fillRect(x, 0, 128, H); }
      const gl = g.createLinearGradient(0, 110, 0, 232); gl.addColorStop(0, em ? '#d9a760' : '#ffe2ad'); gl.addColorStop(1, em ? '#5e4524' : '#8b7352'); g.fillStyle = gl; g.fillRect(x + 8, 104, 70, 128); g.fillRect(x + 86, 104, 34, 146);
      g.fillStyle = em ? rgb(0, 0, 0, .6) : rgb(35, 28, 22, .75); for (let k = 0; k < 6; k++) { const h = rr(12, 40); g.fillRect(x + 12 + k * 11, 232 - h, 8, h); } g.fillRect(x + 100, 104, 3, 146); g.fillRect(x + 42, 104, 3, 128);
      g.fillStyle = bg; g.globalAlpha = em ? .75 : 1; g.fillRect(x + 4, 18, 120, 44); g.globalAlpha = 1; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 34; do g.font = `900 ${f--}px Overpass,Arial`; while (g.measureText(t).width > 108); g.fillText(t, x + 64, 42);
      if (!em) { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#f3eee4' : bg === '#fff' ? '#1565c0' : bg; g.beginPath(); g.moveTo(x + 4 + k * 15, 66); g.lineTo(x + 19 + k * 15, 66); g.lineTo(x + 19 + k * 15, 96); g.arc(x + 11.5 + k * 15, 96, 7.5, 0, Math.PI); g.fill(); } g.fillStyle = rgb(0, 0, 0, .3); g.fillRect(x + 4, 104, 120, 8); }
    });
  };
  return {
    fac, shop: canvasTex(2048, 256, shopDraw(0), { repeat: true, aniso: 8 }), shopE: canvasTex(2048, 256, shopDraw(1), { repeat: true }),
    walk: canvasTex(256, 256, (g, w) => { g.fillStyle = '#a7a199'; g.fillRect(0, 0, w, w); speck(g, w, w, 1800, .07); g.strokeStyle = rgb(40, 36, 32, .45); g.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = rgb(0, 0, 0, rnd() * .08); g.fillRect(i * 64, j * 64, 64, 64); g.strokeRect(i * 64, j * 64, 64, 64); } }, { repeat: true }),
    road: canvasTex(512, 512, (g, w) => { g.fillStyle = '#4b4b4e'; g.fillRect(0, 0, w, w); speck(g, w, w, 9000, .06); for (let i = 0; i < 9; i++) { g.fillStyle = rgb(20, 20, 22, rr(.08, .22)); g.fillRect(rnd() * w, rnd() * w, rr(30, 130), rr(20, 90)); } g.strokeStyle = rgb(15, 15, 17, .5); g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += rr(-40, 40), y += rr(-40, 40)); g.stroke(); } }, { repeat: true, aniso: 8 }),
    grass: canvasTex(256, 256, (g, w) => { g.fillStyle = '#5f7f35'; g.fillRect(0, 0, w, w); for (let i = 0; i < 3500; i++) { g.fillStyle = pick([rgb(40, 70, 20, .25), rgb(150, 160, 60, .22), rgb(200, 120, 40, .16)]); g.fillRect(rnd() * w, rnd() * w, 2, rr(2, 6)); } }, { repeat: true }),
    water: canvasTex(256, 256, (g, w) => { g.fillStyle = '#3e6277'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.strokeStyle = rnd() < .5 ? rgb(255, 230, 200, .13) : rgb(8, 24, 40, .2); g.lineWidth = rr(1, 3); const x = rnd() * w, y = rnd() * w, l = rr(10, 50); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } }, { repeat: true }),
    soft: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.4, rgb(255, 255, 255, .45)); r.addColorStop(1, rgb(255, 255, 255, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }),
    beam: canvasTex(64, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); g.globalCompositeOperation = 'lighter'; for (const x of [24, 40]) { g.save(); g.translate(x, 74); g.scale(.42, 1); const r = g.createRadialGradient(0, 34, 2, 0, 0, 54); r.addColorStop(0, 'rgb(225,205,160)'); r.addColorStop(.45, 'rgb(105,92,68)'); r.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = r; g.fillRect(-60, -74, 120, 128); g.restore(); } })
  };
};

// Times Square reklamalari: bitta atlasda 8 ta
function adAtlas() {
  return canvasTex(2048, 1024, g => {
    const cell = (i, bg, f) => { g.save(); g.translate((i % 4) * 512, Math.floor(i / 4) * 512); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); const l = g.createLinearGradient(0, 0, 300, 512); bg.forEach((c, k) => l.addColorStop(k / (bg.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; f(); g.restore(); };
    const tx = (t, y, s, c, x = 256) => { g.fillStyle = c; do g.font = `900 ${s}px Overpass,Arial`; while (g.measureText(t).width > 470 && s-- > 10); g.fillText(t, x, y); };
    cell(0, ['#ff2e63', '#ff8a00'], () => { for (let i = 0; i < 9; i++) { g.fillStyle = rgb(255, 255, 255, .13); g.beginPath(); g.moveTo(256, 330); g.arc(256, 330, 500, i * .7, i * .7 + .35); g.fill(); } tx('BROADWAY', 130, 104, '#fff'); tx('SHOW', 270, 190, '#ffe600'); tx('TONIGHT 8 PM', 420, 66, '#fff'); });
    cell(1, ['#0077b6', '#00b4d8'], () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(256, 270, 200, 74, 0, 0, 7); g.fill(); g.fillStyle = '#f59e1b'; g.beginPath(); g.ellipse(256, 240, 150, 66, 0, 0, 7); g.fill(); for (let i = 0; i < 60; i++) { g.fillStyle = pick(['#ffd166', '#d9541e', '#7a3b12', '#ffe9b0']); g.beginPath(); g.ellipse(256 + rr(-125, 125), 235 + rr(-45, 40), 9, 4, rnd() * 3, 0, 7); g.fill(); } tx('TOSHKENT OSHI', 90, 70, '#fff'); tx('endi Nyu-Yorkda', 430, 62, '#ffe600'); });
    cell(2, ['#101010', '#2b2b2b'], () => { tx('NYC', 220, 270, '#ffd400'); tx('never sleeps', 410, 78, '#fff'); });
    cell(3, ['#6a00f4', '#f20089'], () => { g.fillStyle = '#0b0b14'; g.fillRect(166, 60, 180, 330); g.fillStyle = '#7ef9ff'; g.fillRect(178, 78, 156, 290); tx('5G', 220, 110, '#0b0b14'); tx('SUPER PHONE', 448, 66, '#fff'); });
    cell(4, ['#e10600', '#a30000'], () => { g.fillStyle = '#fff'; g.fillRect(212, 60, 88, 60); g.beginPath(); g.moveTo(212, 120); g.lineTo(160, 200); g.lineTo(160, 400); g.lineTo(352, 400); g.lineTo(352, 200); g.lineTo(300, 120); g.fill(); tx('COLA', 300, 82, '#e10600'); tx('ICE COLD', 458, 64, '#fff'); });
    cell(5, ['#004e98', '#3a6ea5', '#ff6700'], () => { g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(256, 260, 110, 0, 7); g.fill(); g.fillStyle = '#0b1e36'; for (let i = 0; i < 14; i++) { const h = rr(50, 200); g.fillRect(i * 38, 380 - h, 32, h); } g.fillRect(0, 380, 512, 132); tx('NEW YORK', 446, 90, '#fff'); });
    cell(6, ['#00a878', '#d8f1a0'], () => { tx('KING OF', 110, 82, '#003d2b'); tx('NEW', 235, 150, '#fff'); tx('YORK', 370, 160, '#fff'); });
    cell(7, ['#ffd400', '#ffb000'], () => { g.fillStyle = '#111'; for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillRect(i * 32, j * 32, 32, 32); g.fillRect(i * 32, 448 + j * 32, 32, 32); } tx('TAXI', 210, 190, '#111'); tx('24 / 7', 360, 110, '#111'); });
  }, { aniso: 8 });
}

City.build = function (world, seed) {
  const tx = this.tx = this.tx || this.textures(); _seed = Math.imul(seed + 7, 2654435761) | 0; for (let i = 0; i < 5; i++) rnd();
  if (this.root) { world.remove(this.root); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); const m = o.material, own = m && !Object.values(this.mats).flat().includes(m); if (own) { if (m.map && !Object.values(tx).includes(m.map)) m.map.dispose(); m.dispose(); } }); }
  const scene = this.root = new T.Group(); world.add(scene); Hash.m.clear(); Cull.L = []; this.seed = seed; this.props = []; this.active = []; this.parked = []; this.blocks = []; this.det = []; this.fountains = []; this._bk = null;
  const M = this.mats, L = o => new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, o));
  if (!M.fac) {
  M.env = null; const fac = tx.fac.map((f, i) => L({ map: f.map, emissiveMap: f.em, emissive: 0xffffff, emissiveIntensity: 0, reflectivity: i === 4 || i === 7 ? .42 : .3 }));
  M.fac = fac; M.shop = L({ map: tx.shop, emissiveMap: tx.shopE, emissive: 0xffffff }); M.walk = L({ map: tx.walk }); M.plain = L({});
  M.glow = new T.MeshBasicMaterial({ vertexColors: true }); M.ad = new T.MeshBasicMaterial({ map: adAtlas(), vertexColors: true });
  M.trim = new T.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x222222 }); M.glass = new T.MeshPhongMaterial({ vertexColors: true, shininess: 100, specular: 0x444444, reflectivity: .24, combine: T.MixOperation });
  for (const k of ['glow', 'trim', 'glass']) M[k + 'I'] = M[k].clone(); M.plainI = L({}); M.plainC = L({}); // instanslar uchun alohida nusxalar
  M.road = new T.MeshLambertMaterial({ map: tx.road }); M.grass = L({ map: tx.grass }); M.water = new T.MeshPhongMaterial({ map: tx.water, reflectivity: .4, shininess: 60, specular: 0x554433, combine: T.MixOperation });
  M.mark = new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); M.tube = new T.MeshBasicMaterial({ vertexColors: true }); Glow.init(tx.soft); Wet.patch(M.road, 0); Wet.patch(M.mark, .3); Wet.patch(M.walk, .7); Wet.cam.layers.enable(2); for (const m of [M.plain, M.plainI, M.plainC, M.grass]) Snow.patch(m); }
  const fac = M.fac;
  // shahar bo'laklarga bo'linadi: ko'rinmaganlari chizilmaydi
  const chunks = new Map(); let B; const use = (x, z) => { const k = Math.floor((x + 1000) / 200) + ',' + Math.floor((z + 1080) / 216); if (!chunks.has(k)) chunks.set(k, { fac: fac.map(() => new Bag()), shop: new Bag(), walk: new Bag(), plain: new Bag(), det: new Bag(), glow: new Bag(), ad: new Bag(), grass: new Bag(), mark: new Bag(), neon: new Bag(), tube: new Bag() }); return B = chunks.get(k); }; use(0, 0); const W = col(0xffffff), roof = [col(0x6a6560), col(0x4c4a4a), col(0x857a6c), col(0x5b5048)];
  const flat = (b, x0, x1, z0, z1, y, k, t) => b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], k, t ? [x0 / t, -z1 / t, x1 / t, -z0 / t] : null);

  const fbox = (st, x0, x1, y0, y1, z0, z1, tint, shade) => {
    const f = n => { const c = Math.max(1, Math.round(n / 3)), o = Math.floor(rnd() * 8) / 8; return [o, c / 8 + o]; }, r = Math.max(1, Math.round((y1 - y0) / 3.5)) / 8, v = Math.floor(rnd() * 8) / 8, a = f(x1 - x0), b = f(z1 - z0);
    B.fac[st].box(x0, x1, y0, y1, z0, z1, tint, { uvx: [a[0], v, a[1], v + r], uvz: [b[0], v, b[1], v + r], top: false, shade });
    B.plain.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], pick(roof));
  };
  const trimBand = (x0, x1, z0, z1, y, h, e, k) => B.plain.box(x0 - e, x1 + e, y, y + h, z0 - e, z1 + e, k, { bottom: true });
  const tank = (x, y, z) => { const w = col(0x6d4a31); for (const a of [-1, 1]) for (const b of [-1, 1]) B.plain.cbox(x + a * 1.1, y, z + b * 1.1, .18, 2.6, .18, col(0x2d2a28)); B.plain.cyl(x, y + 2.6, z, 1.75, 1.65, 3.4, w, 12); B.plain.cyl(x, y + 6, z, 1.95, .05, 1.5, col(0x3c332d), 12); };
  const stone = [col(0xe8dcc4), col(0xcbbd9f), col(0xf2ead9)];
  const tintOf = () => { const q = rr(.82, 1.12); return new T.Color(q * rr(.95, 1.05), q, q * rr(.93, 1.04)); };

  // ---- Bino grammatikasi: hajm -> qavatlar -> fasad detallari -> tom ----
  let lot = [0, 0, 0, 0]; const MAS = st => st < 4 || st > 7;
  // devor yuzasi ustida ishlash: u — devor bo'ylab, o — tashqariga
  const face = (x0, x1, z0, z1, d) => { const pt = d === 0 ? (u, o) => [x0 + u, z1 + o] : d === 1 ? (u, o) => [x1 + o, z1 - u] : d === 2 ? (u, o) => [x1 - u, z0 - o] : (u, o) => [x0 - o, z0 + u];
    return { d, len: d % 2 ? z1 - z0 : x1 - x0, pt, bx(b, u0, u1, y0, y1, o0, o1, k, o) { const p = pt(u0, o0), q = pt(u1, o1); b.box(Math.min(p[0], q[0]), Math.max(p[0], q[0]), y0, y1, Math.min(p[1], q[1]), Math.max(p[1], q[1]), k, o); }, fin(b, u, w, y0, y1, o, k) { const v = (a, c, y) => { const p = pt(a, c); return [p[0], y, p[1]]; }, a = u - w / 2, c = u + w / 2; b.quad(v(a, o, y0), v(c, o, y0), v(c, o, y1), v(a, o, y1), k); b.quad(v(a, 0, y0), v(a, o, y0), v(a, o, y1), v(a, 0, y1), k); b.quad(v(c, o, y0), v(c, 0, y0), v(c, 0, y1), v(c, o, y1), k); } }; };
  const faces = (r, all) => [0, 1, 2, 3].filter(d => all || (d === 0 ? r[3] >= lot[3] - .01 : d === 1 ? r[1] >= lot[1] - .01 : d === 2 ? r[2] <= lot[2] + .01 : r[0] <= lot[0] + .01)).map(d => face(...r, d));
  // ko'pburchak asosli minora (yumaloq, sakkizburchak, buralgan)
  const prism = (st, pts, y0, y1, tint, pts2 = pts, cap = true) => { let u = Math.floor(rnd() * 8) / 8; const v = Math.floor(rnd() * 8) / 8, r = Math.max(1, Math.round((y1 - y0) / 3.5)) / 8, n = pts.length; let cx = 0, cz = 0; for (const p of pts2) { cx += p[0] / n; cz += p[1] / n; }
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], c = pts2[(i + 1) % n], d = pts2[i], w = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)) / 8; B.fac[st].quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], tint, [u, v, u + w, v + r]); u += w; if (cap) B.plain.quad([d[0], y1, d[1]], [c[0], y1, c[1]], [cx, y1, cz], [cx, y1, cz], roof[1]); } };
  const ngon = (cx, cz, a, b, n, t = 0) => Array.from({ length: n }, (_, i) => { const q = -i / n * 6.2832 + t; return [cx + Math.cos(q) * a, cz + Math.sin(q) * b]; });
  const mullion = [col(0x4b5a66), col(0x30292a), col(0x5f7f78)];
  const tier = (st, r, y0, y1, t, o = {}) => { // bitta hajm bo'lagi + vertikal ritm
    fbox(st, r[0], r[1], y0, y1, r[2], r[3], t, o.shade); if (y1 - y0 < 10) return; const g = !MAS(st), step = g ? 3 : 6, big = y1 > 45;
    if (g || (big && (st === 2 || st === 8 || st === 3))) for (const f of faces(r, o.all)) { const n = Math.max(1, Math.round(f.len / step)); for (let i = 0; i <= n; i++) f.fin(B.det, clamp(i / n * f.len, .2, f.len - .2), g ? .14 : .7, y0, y1 + (g ? 0 : .8), g ? .22 : .38, g ? mullion[st === 4 ? 0 : st === 7 ? 2 : 1] : pick(stone)); }
  };
  const rooftop = (r, h, st) => {
    const cx = (r[0] + r[1]) / 2, cz = (r[2] + r[3]) / 2, w = r[1] - r[0], d = r[3] - r[2], g = col(0xa7adb0), X = q => cx + q * w, Z = q => cz + q * d;
    const bw = Math.min(6, w * .4), bd = Math.min(6, d * .4), bh = rr(2.2, 4), bx = X(rr(-.2, .2)), bz = Z(rr(-.2, .2)); B.plain.cbox(bx, h + .3, bz, bw, bh, bd, pick(roof)); B.det.cbox(bx + bw / 2 + .02, h + .3, bz, .06, 2.1, .9, col(0x39434a));
    if (MAS(st) && h < 95 && rnd() < .6 && w > 9) tank(X(.24), h + .4, Z(-.22));
    if (w > 7 && d > 7) for (let i = 0; i < 3; i++) if (rnd() < .6) { const x = X(rr(-.36, .36)), z = Z(rr(.2, .38)); B.det.cbox(x, h + .3, z, 1.7, 1.1, 1.3, g); B.det.cyl(x, h + 1.4, z, .5, .5, .12, K.trim, 10); }
    if (rnd() < .22 && w > 9 && h < 90) for (let i = 0; i < 5; i++) { const x = X(rr(-.4, .4)), z = Z(-.38 + rr(0, .1)); B.det.cbox(x, h + .3, z, 1.5, .6, .9, col(0x7a4f33)); B.det.geo(new T.IcosahedronGeometry(.75, 1), pick([col(0x5f7f35), col(0x86962f), col(0x41652f)]), TR(x, h + 1.3, z)); }
    if (h > 110 && rnd() < .5) { B.plain.cyl(cx, h, cz, .35, .08, rr(14, 30), col(0x9a9a9a), 6); }
    else if (h > 90 && w > 15 && d > 15 && rnd() < .5) { B.det.cyl(cx, h + .3 + bh, cz, 6, 6, .4, col(0x4a4d50), 20); const q = new T.RingGeometry(4.2, 4.8, 24); q.rotateX(-Math.PI / 2); B.det.geo(q, K.white, TR(cx, h + .75 + bh, cz)); for (const e of [-1, 1]) flat(B.det, cx + e * 1.4 - .3, cx + e * 1.4 + .3, cz - 1.8, cz + 1.8, h + .75 + bh, K.white); flat(B.det, cx - 1.2, cx + 1.2, cz - .3, cz + .3, h + .75 + bh, K.white); }
  };
  const spill = [], hx = h => new T.Color(h);
  const neon = (F, h, hot) => { const keep = _seed; for (const f of F) {
    if (h > 13 && f.len > 7 && rnd() < (hot ? .5 : .2)) { const i = Math.floor(rnd() * 8), H = clamp(h * .4, 7, 12.5), w = H / 4, u = rnd() < .5 ? 1.2 : f.len - 1.2, y0 = 5.8, q = [.5 + (i % 4) / 8, i < 4 ? .5 : 0, .5 + (i % 4 + 1) / 8, i < 4 ? 1 : .5], k = new T.Color(1, rnd(), 0), v = (a, o, y) => { const p = f.pt(a, o); return [p[0], y, p[1]]; }, o0 = .3, o1 = .3 + w; f.bx(B.plain, u - .09, u + .09, y0 + .15, y0 + H - .15, o0 + .12, o1 - .12, K.trim, { bottom: true }); for (const y of [y0 + 1, y0 + H - 1]) f.bx(B.plain, u - .05, u + .05, y, y + .1, 0, o0 + .2, K.trim);
      B.neon.quad(v(u + .13, o1, y0), v(u + .13, o0, y0), v(u + .13, o0, y0 + H), v(u + .13, o1, y0 + H), k, q); B.neon.quad(v(u - .13, o0, y0), v(u - .13, o1, y0), v(u - .13, o1, y0 + H), v(u - .13, o0, y0 + H), k, q); const p = f.pt(u, 3); spill.push([p[0], p[1], 15, hx(NEON_V[i][1]), .8]); }
    if (rnd() < (hot ? .75 : .34)) { const i = Math.floor(rnd() * 16), W = Math.min(5.2, f.len - .6), H = W / 2, u = rr(W / 2 + .2, f.len - W / 2 - .2), y0 = 5.5, q = [(i % 2) / 4, 1 - (Math.floor(i / 2) + 1) / 8, (i % 2 + 1) / 4, 1 - Math.floor(i / 2) / 8], v = (a, y) => { const p = f.pt(a, .2); return [p[0], y, p[1]]; }; f.bx(B.plain, u - W / 2 + .2, u + W / 2 - .2, y0 + .2, y0 + H - .2, .04, .15, K.trim); B.neon.quad(v(u - W / 2, y0), v(u + W / 2, y0), v(u + W / 2, y0 + H), v(u - W / 2, y0 + H), new T.Color(1, rnd(), 0), q); const p = f.pt(u, 2.6); spill.push([p[0], p[1], 12, hx(NEON_H[i][1]), .7]); }
    if (rnd() < (hot ? .5 : .2)) { const c = pick(['#ff2d6e', '#20d8ff', '#ffb020', '#a04dff', '#2dffa0']); for (const y of [5.02, 5.2]) f.bx(B.tube, .1, f.len - .1, y, y + .07, .24, .31, col(c)); const p = f.pt(f.len / 2, 2); spill.push([p[0], p[1], Math.min(20, f.len + 4), hx(c), .45]); }
  } _seed = keep; };
  const AWN = [0xb3261e, 0x1f5f3a, 0x1c3f73, 0xc98a1b, 0x3b3b3b, 0x7a2f5b].map(col), iron = col(0x1d1d1f);
  const building = (x0, x1, z0, z1, h, st, o = {}) => {
    const t = tintOf(), n = w => { const c = Math.max(1, Math.round(w / 4.5)), a = Math.floor(rnd() * 16) / 16; return [a, 0, a + c / 16, 1]; }, R = [x0, x1, z0, z1], F = faces(R), W0 = x1 - x0, D0 = z1 - z0, inset = e => [x0 + e, x1 - e, z0 + e, z1 - e]; let y = .15, tops = R, flatRoof = true;
    if (o.shop !== false) {
      B.shop.box(x0, x1, .15, 4.9, z0, z1, W, { uvx: n(W0), uvz: n(D0), top: false }); trimBand(x0, x1, z0, z1, 4.9, .35, .18, pick(stone)); y = 5.2;
      neon(F, h, lot[0] >= AX(2) + 9 && lot[1] <= AX(4) - 9 && lot[2] > SZ(4) && lot[3] < SZ(9));
      for (const f of F) { const c = Math.max(1, Math.round(f.len / 4.5)), s = f.len / c; for (let i = 0; i < c; i++) { const q = rnd(); if (q > .34) continue; const u0 = i * s + .25, u1 = (i + 1) * s - .25, k = pick(AWN), v = (u, e, yy) => { const p = f.pt(u, e); return [p[0], yy, p[1]]; }; B.det.quad(v(u0, 1.35, 2.95), v(u1, 1.35, 2.95), v(u1, .04, 3.65), v(u0, .04, 3.65), k); B.det.quad(v(u0, 1.35, 2.68), v(u1, 1.35, 2.68), v(u1, 1.35, 2.95), v(u0, 1.35, 2.95), k); B.det.quad(v(u0, .04, 2.95), v(u0, 1.35, 2.95), v(u0, .04, 3.65), v(u0, .04, 3.65), k); B.det.quad(v(u1, 1.35, 2.95), v(u1, .04, 2.95), v(u1, .04, 3.65), v(u1, .04, 3.65), k); } }
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, big = W0 > 19 && D0 > 19;
    const form = o.form || (h < 52 ? 'slab' : !big ? 'slab' : MAS(st) ? pick(['step', 'step', 'ziggurat', 'podium']) : pick(['podium', 'round', 'octagon', 'twist', 'wedge', 'step', 'slab']));
    if (form === 'step' || form === 'ziggurat') { const m = form === 'step' ? 3 : 5, e = Math.min(W0, D0) * (form === 'step' ? .1 : .075); let a = y; for (let i = 0; i < m; i++) { const b = i === m - 1 ? h : lerp(y, h, form === 'step' ? [.5, .78][i] : [.34, .54, .7, .85][i]) + rr(-2, 2), r = inset(e * i); tier(st, r, a, b, t, { shade: i ? 0 : .6, all: i > 0 }); if (i < m - 1) trimBand(...r, b, .7, .1, stone[1]); a = b; tops = r; } }
    else if (form === 'slab') tier(st, R, y, h, t, { shade: .6 });
    else { // podium ustidagi minora
      const p = clamp(h * .16, 11, 24), r = Math.min(W0, D0) / 2; tier(st, R, y, p, t, { shade: .6 }); trimBand(...R, p, .7, .15, MAS(st) ? stone[1] : roof[1]);
      if (form === 'podium') { tops = [cx - W0 * .33, cx + W0 * .33, cz - D0 * .33, cz + D0 * .33]; tier(st, tops, p, h, t, { all: true }); }
      else if (form === 'round') { const a = Math.min(W0 * .42, r * 1.25), b = r * .84, m = p + (h - p) * .72; prism(st, ngon(cx, cz, a, b, 28), p, m, t); prism(st, ngon(cx, cz, a * .8, b * .8, 28), m, h, t); for (let q = p + 14; q < m; q += 14) prism(5, ngon(cx, cz, a + .3, b + .3, 28), q, q + .8, stone[2]); tops = [cx - a * .55, cx + a * .55, cz - b * .55, cz + b * .55]; }
      else if (form === 'octagon') { const a = Math.min(W0 * .42, r * 1.3), b = r * .86, k = .35, oc = q => [[-a * q, b * q * (1 - k * 1.4)], [-a * q * (1 - k), b * q], [a * q * (1 - k), b * q], [a * q, b * q * (1 - k * 1.4)], [a * q, -b * q * (1 - k * 1.4)], [a * q * (1 - k), -b * q], [-a * q * (1 - k), -b * q], [-a * q, -b * q * (1 - k * 1.4)]].map(v => [cx + v[0], cz + v[1]]); prism(st, oc(1), p, h * .86, t); prism(st, oc(.84), h * .86, h, t); tops = [cx - a * .6, cx + a * .6, cz - b * .6, cz + b * .6]; }
      else if (form === 'twist') { const N = Math.round((h - p) / 7), s = r * .74, sq = a => [0, 1, 2, 3].map(i => { const q = -i * Math.PI / 2 + a + Math.PI / 4; return [cx + Math.cos(q) * s * 1.35, cz + Math.sin(q) * s * 1.35]; }), tw = rr(.7, 1.3) * (rnd() < .5 ? 1 : -1); for (let i = 0; i < N; i++) prism(st, sq(i / N * tw), lerp(p, h, i / N), lerp(p, h, (i + 1) / N), t, sq((i + 1) / N * tw), i === N - 1); tops = [cx - s * .6, cx + s * .6, cz - s * .6, cz + s * .6]; }
      else { const a = W0 * .36, b = D0 * .36, q = h - b * 1.3; tops = [cx - a, cx + a, cz - b, cz + b]; tier(st, tops, p, q, t, { all: true }); const [X0, X1, Z0, Z1] = tops, w = Math.round(W0 * .72 / 3) / 8, d = Math.round(D0 * .72 / 3) / 8, v = Math.round((h - q) / 3.5) / 8; B.fac[st].quad([X0, q, Z1], [X1, q, Z1], [X1, h, Z0], [X0, h, Z0], t, [0, 0, w, d]); B.fac[st].quad([X1, q, Z0], [X0, q, Z0], [X0, h, Z0], [X1, h, Z0], t, [0, 0, w, v]); B.fac[st].quad([X1, q, Z1], [X1, q, Z0], [X1, h, Z0], [X1, h, Z0], t, [0, 0, d, v]); B.fac[st].quad([X0, q, Z0], [X0, q, Z1], [X0, h, Z0], [X0, h, Z0], t, [0, 0, d, v]); flatRoof = false; }
    }
    const box = !['round', 'octagon', 'twist', 'wedge'].includes(form);
    if (box) { if (MAS(st)) { trimBand(...tops, h - .3, .5, .55, pick(stone)); trimBand(...tops, h + .2, .5, .25, pick(stone)); if (form === 'slab' && h < 45) for (const f of F) for (let u = .6; u < f.len; u += 1.4) f.fin(B.det, u, .3, h - 1, h - .3, .45, stone[1]); } else trimBand(...tops, h, .8, .02, roof[1]); }
    if (h > 75 && box && Math.abs(Math.floor(h * 97)) % 3 === 0) { const c = col(['#ff2d6e', '#20d8ff', '#ffb020', '#a04dff', '#dfe8ff'][Math.floor(h * 31) % 5]); for (const f of faces(tops, true)) for (const y of [h - 1.6, h - 4.6]) f.bx(B.tube, 0, f.len, y, y + .32, .4, .62, c); }
    if (flatRoof) rooftop(tops, h, st);
    // o't narvonlari, balkonlar, konditsionerlar
    if (form === 'slab' && F.length && h < 80 && MAS(st)) { const f = pick(F);
      if (st < 2 && h < 36 && f.len > 8 && rnd() < .65) { const u = rr(3, f.len - 3), a = u - 2.4, b = u + 2.4; let k = 0; for (let q = 8.6; q < h - 2; q += 3.5, k++) { f.bx(B.det, a, b, q, q + .08, .02, 1.15, iron); for (const e of [.5, 1]) f.bx(B.det, a, b, q + e, q + e + .05, 1.1, 1.15, iron); for (let i = 0; i <= 6; i++) f.fin(B.det, lerp(a + .03, b - .03, i / 6), .05, q, q + 1, 1.14, iron); if (q + 3.5 < h - 2) { const p0 = f.pt(k % 2 ? a + .5 : b - .5, .75), p1 = f.pt(k % 2 ? b - 1.1 : a + 1.1, .75); B.det.bar([p0[0], q + .1, p0[1]], [p1[0], q + 3.5, p1[1]], .55, .07, iron); } } }
      else if ((st === 3 || st === 6 || st === 9) && rnd() < .6) { const m = Math.max(1, Math.floor(f.len / 6)); for (let i = 0; i < m; i++) { const u = (i + .5) * f.len / m; for (let q = 8.7; q < h - 2; q += 3.5) { f.bx(B.det, u - 1.5, u + 1.5, q, q + .16, 0, 1.3, stone[2]); f.bx(B.det, u - 1.5, u + 1.5, q + .16, q + 1, 1.22, 1.28, col(0x5d7480)); } } }
      for (let i = 0; i < 5; i++) if (rnd() < .6) { const g = pick(F), c = Math.floor(g.len / 3), u = (Math.floor(rnd() * c) + .5) * g.len / c, q = y + Math.floor(rnd() * Math.min(8, (h - y) / 3.5)) * 3.5 + 1; if (q < h - 2) g.bx(B.det, u - .4, u + .4, q, q + .5, .02, .5, col(0xc9c9c4)); } }
    if (o.solid !== false) Hash.box(x0, x1, z0, z1);
  };

  // ---- Tumanlar: har urug'da balandlik cho'qqilari va uslublar boshqacha ----
  const PK = Array.from({ length: 3 }, (_, i) => ({ x: rr(1, 7), z: i ? rr(0, 12) : rr(4, 8), a: rr(48, 82), s: rr(1.4, 2.7) })), DST = Array.from({ length: 6 }, (_, i) => ({ x: rr(0, 8), z: rr(-2, 14), k: ['brick', 'deco', 'glass', 'modern', 'brown', 'mixed'][i] }));
  const hAt = (i, j) => { let h = 22; for (const p of PK) h += p.a * Math.exp(-(Math.pow(i + .5 - p.x, 2) + Math.pow((j + .5 - p.z) * .72, 2)) / (2 * p.s * p.s)); return Math.min(h, 118); };
  const STY = { brick: [[0, 1, 1, 9], [0, 2, 8], [2, 8, 4]], deco: [[1, 3, 0], [2, 3, 8], [2, 8, 2, 8, 5]], glass: [[3, 6], [4, 6, 7], [4, 7, 4, 5]], modern: [[6, 3], [6, 3, 7], [6, 5, 7, 4]], brown: [[9, 9, 1], [9, 8, 3], [8, 2, 5]], mixed: [[0, 1, 3, 9], [0, 2, 3, 4, 6], [2, 3, 4, 5, 7, 8]] };
  let dist = 'mixed'; const styleFor = h => pick(STY[dist][h < 30 ? 0 : h < 60 ? 1 : 2]);
  const fillLot = (x0, x1, z0, z1, H) => {
    lot = [x0, x1, z0, z1]; const q = rnd();
    if (H > 60 && q < .2) return building(x0, x1, z0, z1, H * rr(1.1, 1.8), pick([2, 8, 5, 4]));
    if (H > 48 && q < .55) { // ikki-uch minora va past binolar
      const m = lerp(x0, x1, rr(.36, .6)), H1 = H * rr(1.2, 1.9), H2 = H * rr(.7, 1.3); building(x0, m, z0, z1, H1, styleFor(H1)); const mz = lerp(z0, z1, rr(.42, .58)); building(m, x1, z0, mz, H2, styleFor(H2)); const H3 = H * rr(.4, 1); building(m, x1, mz, z1, H3, styleFor(H3)); return; }
    const mz = (z0 + z1) / 2 + rr(-3, 3); for (const [a, b] of [[z0, mz], [mz, z1]]) { const n = H > 60 ? pick([2, 3]) : pick([3, 4, 5]), w = Array.from({ length: n }, () => rr(.7, 1.3)), s = w.reduce((p, c) => p + c); let x = x0; w.forEach((v, k) => { const e = k === n - 1 ? x1 : x + (x1 - x0) * v / s, h = Math.max(13, H * rr(.45, 1.45)); building(x, e, a, b, h, styleFor(h)); x = e; }); }
  };
  // ochiq joylar: maydon, bog', basketbol, avtoturargoh
  const bench = (x, z, r) => { for (const q of [0, 1]) B.det.cbox(x, .55, z + (r ? 0 : q * .22 - .1), r ? .5 : 1.8, .07, r ? 1.8 : .18, col(0x7d5432)); for (const q of [-.7, .7]) B.det.cbox(x + (r ? 0 : q), .15, z + (r ? q : 0), r ? .4 : .08, .42, r ? .08 : .4, iron); };
  const open = {
    plaza(a, b, c, d, H) { flat(B.walk, a, b, c, d, .17, stone[2], 6); const w = (b - a) * .46, l = rnd() < .5; lot = l ? [a, a + w, c, d] : [b - w, b, c, d]; building(...lot, H * rr(1.35, 1.9), pick([4, 7, 5, 6]), { form: pick(['podium', 'round', 'octagon', 'twist', 'wedge']) }); const x = l ? b - (b - a - w) / 2 : a + (b - a - w) / 2, z = (c + d) / 2; B.plain.cyl(x, .17, z, 5.4, 5.2, .6, stone[0], 28); B.plain.cyl(x, .6, z, 4.8, 4.8, .2, col(0x5f97ad), 28); B.plain.cyl(x, .7, z, .8, .5, 1.6, stone[0], 14); B.plain.cyl(x, 2.3, z, .5, 1.7, .35, stone[0], 18); Hash.circle(x, z, 5.4); City.fountains.push([x, z]); for (let i = 0; i < 10; i++) { const q = i / 10 * 6.2832; tree(x + Math.cos(q) * 12.5, z + Math.sin(q) * 18, rr(.8, 1.05)); if (i % 2) bench(x + Math.cos(q) * 8.5, z + Math.sin(q) * 9, i % 4 === 1); } },
    park(a, b, c, d) { flat(B.grass, a, b, c, d, .19, W, 8); const cx = (a + b) / 2, cz = (c + d) / 2, p = col(0xb9a27c); flat(B.plain, a, b, cz - 1.6, cz + 1.6, .21, p); flat(B.plain, cx - 1.6, cx + 1.6, c, d, .215, p); B.plain.cyl(cx, .2, cz, 5, 5, .03, p, 24); B.plain.cyl(cx, .2, cz, 1.5, 1.3, 1.1, stone[0], 12); B.plain.cyl(cx, 1.3, cz, .6, .35, 3.4, col(0x4f7f6b), 10); B.plain.geo(new T.SphereGeometry(.42, 12, 8), col(0x4f7f6b), TR(cx, 5, cz)); Hash.circle(cx, cz, 1.5); for (let i = 0; i < 24; i++) { const x = rr(a + 2, b - 2), z = rr(c + 2, d - 2); if (Math.abs(x - cx) > 3.6 && Math.abs(z - cz) > 3.6) tree(x, z, rr(1, 1.5)); } for (let x = a + 6; x < b - 4; x += 9) if (Math.abs(x - cx) > 6) { bench(x, cz - 2.4); bench(x + 3, cz + 2.4); } },
    court(a, b, c, d, H) { const m = lerp(a, b, .52); fillLot(a, m, c, d, H); const x0 = m + 1, x1 = b - 1, z0 = c + 1, z1 = d - 1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, wl = K.white; flat(B.plain, x0, x1, z0, z1, .18, col(0x2f6f62)); flat(B.plain, cx - 8, cx + 8, cz - 14, cz + 14, .19, col(0xb4532f)); for (const q of [-1, 1]) { flat(B.det, cx - 8, cx + 8, cz + q * 14 - .06, cz + q * 14 + .06, .2, wl); flat(B.det, cx + q * 8 - .06, cx + q * 8 + .06, cz - 14, cz + 14, .2, wl); flat(B.det, cx - 2.4, cx + 2.4, cz + q * 8.4 - .06, cz + q * 8.4 + .06, .2, wl); B.plain.cyl(cx, .15, cz + q * 14.6, .12, .1, 3.6, iron, 6); B.plain.cbox(cx, 3, cz + q * 13.6, 1.8, 1.1, .06, wl); B.det.geo(new T.TorusGeometry(.24, .025, 6, 16).rotateX(Math.PI / 2), col(0xe0531f), TR(cx, 3.1, cz + q * 13.3)); Hash.circle(cx, cz + q * 14.6, .15); } flat(B.det, cx - 8, cx + 8, cz - .06, cz + .06, .2, wl); const rg = new T.RingGeometry(1.8, 1.92, 28); rg.rotateX(-Math.PI / 2); B.det.geo(rg, wl, TR(cx, .2, cz)); for (const [u0, u1, v0, v1] of [[x0, x1, z0, z0], [x0, x1, z1, z1], [x1, x1, z0, z1]]) { const n = Math.round(Math.hypot(u1 - u0, v1 - v0) / 3); for (let i = 0; i <= n; i++) B.det.cbox(lerp(u0, u1, i / n), .15, lerp(v0, v1, i / n), .08, 3, .08, iron); for (const y of [.5, 1.7, 3.1]) B.det.bar([u0, y, v0], [u1, y, v1], .05, .05, iron); Hash.box(Math.min(u0, u1) - .1, Math.max(u0, u1) + .1, Math.min(v0, v1) - .1, Math.max(v0, v1) + .1); } },
    lot(a, b, c, d, H) { const m = lerp(a, b, .45); fillLot(a, m, c, d, H); flat(B.plain, m, b, c, d, .17, col(0x4d4e50)); for (const z of [c + 4, d - 4, (c + d) / 2 - 3, (c + d) / 2 + 3]) for (let x = m + 3; x < b - 2; x += 3.1) { flat(B.det, x - 1.6, x - 1.5, z - 2.5, z + 2.5, .185, K.white); if (rnd() < .62) { const t = pick(['sedan', 'suv', 'sedan', 'taxi']); City.parked.push({ x, z, y: .17, h: rnd() < .5 ? 0 : Math.PI, t, c: t === 'taxi' ? col(0xffb400) : col(pick(PAINTS)) }); } } B.plain.cbox(b - 3, .15, c + 9, 1.8, 2.6, 1.8, col(0xd9a514)); Hash.box(b - 3.9, b - 2.1, c + 8.1, c + 9.9); }
  };
  const walk = (x0, x1, z0, z1) => { B.walk.box(x0, x1, 0, .15, z0, z1, col(0xbdb8b0), { uvx: [0, 0, 20, .05], top: false }); flat(B.walk, x0, x1, z0, z1, .15, W, 4); };

  // ---- Diqqatga sazovor joylar ----
  const lime = col(0xe9dfcb);
  const empire = (cx, cz) => {
    const st = 2, bx = (w, d, a, b) => fbox(st, cx - w / 2, cx + w / 2, a, b, cz - d / 2, cz + d / 2, lime, a < 6 ? .7 : 1);
    B.shop.box(cx - 34, cx + 34, .15, 4.9, cz - 24, cz + 24, W, { uvx: [0, 0, 1, 1], uvz: [0, 0, .7, 1], top: false }); trimBand(cx - 34, cx + 34, cz - 24, cz + 24, 4.9, .5, .2, stone[0]);
    bx(68, 48, 5.2, 26); bx(56, 38, 26, 78); bx(46, 30, 78, 96); bx(36, 25, 96, 205); bx(28, 20, 205, 222); bx(20, 15, 222, 234);
    trimBand(cx - 14, cx + 14, cz - 10, cz + 10, 221, 1.2, .2, stone[2]); B.glow.cyl(cx, 235, cz, 5.4, 4.6, 12, col(0xffe3b0), 12); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; B.plain.cbox(cx + Math.cos(a) * 5.4, 234, cz + Math.sin(a) * 5.4, 1.1, 15, 1.1, col(0xb9bec2)); }
    B.plain.cyl(cx, 249, cz, 5, 3, 6, col(0xc7ccd0), 12); B.plain.cyl(cx, 255, cz, 1.6, .9, 14, col(0xa9afb4), 8); B.plain.cyl(cx, 269, cz, .5, .06, 30, col(0xa9afb4), 6); B.glow.cbox(cx, 298, cz, .7, .7, .7, col(0xff2a1a)); Hash.box(cx - 34, cx + 34, cz - 24, cz + 24);
  };
  const chrysler = (cx, cz) => {
    const st = 2, sil = col(0xc3c9cf), bx = (w, a, b) => fbox(st, cx - w / 2, cx + w / 2, a, b, cz - w / 2, cz + w / 2, col(0xe4e2de), a < 6 ? .7 : 1);
    B.shop.box(cx - 22, cx + 22, .15, 4.9, cz - 22, cz + 22, W, { uvx: [0, 0, .62, 1], top: false }); bx(44, 4.9, 40); bx(34, 40, 62); bx(25, 62, 152);
    for (const a of [-1, 1]) for (const b of [-1, 1]) B.plain.bar([cx + a * 12, 146, cz + b * 12], [cx + a * 16.5, 149, cz + b * 16.5], 1.2, 1.2, sil);
    for (let k = 0; k < 7; k++) { const w = 23 * Math.pow(1 - k / 7.6, .75), y = 152 + k * 6.2; B.plain.cbox(cx, y, cz, w, 6.3, w, sil); for (let q = -2; q <= 2; q++) { const o = q * w / 6, s = w / 16; for (const g of [-1, 1]) { const z = cz + g * (w / 2 + .06), x = cx + g * (w / 2 + .06); B.glow.quad([cx + o - s * g, y + 1, z], [cx + o + s * g, y + 1, z], [cx + o, y + 5, z], [cx + o, y + 5, z], col(0xffdf9c)); B.glow.quad([x, y + 1, cz + o + s * g], [x, y + 1, cz + o - s * g], [x, y + 5, cz + o], [x, y + 5, cz + o], col(0xffdf9c)); } } }
    B.plain.cyl(cx, 195, cz, 3.2, .1, 46, sil, 8); Hash.box(cx - 22, cx + 22, cz - 22, cz + 22);
  };
  const grandCentral = (x0, x1, z0, z1) => {
    const cx = (x0 + x1) / 2, z = z1; B.plain.box(x0 + 3, x1 - 3, .15, 17, z0, z1 - 2, lime); B.plain.box(x0 + 1, x1 - 1, 17, 19.5, z0 - 1, z1, stone[0]); B.plain.box(x0 + 10, x1 - 10, 19.5, 24, z0 + 5, z1 - 5, col(0x4d8571));
    for (let i = -2; i <= 2; i++) { const x = cx + i * 12, w = 3.6; B.glow.quad([x - w, 1.4, z - 1.92], [x + w, 1.4, z - 1.92], [x + w, 11, z - 1.92], [x - w, 11, z - 1.92], col(0x8a6a3c)); B.glow.geo(new T.CircleGeometry(w, 14, 0, Math.PI), col(0x8a6a3c), TR(x, 11, z - 1.92)); for (let k = -1; k <= 1; k++) B.plain.cbox(x + k * 1.8, 1.4, z - 1.85, .2, 12.5, .1, col(0x2c2a28)); }
    for (let i = -3; i < 3; i++) for (const q of [-.9, .9]) B.plain.cyl(cx + 6 + i * 12 + q, .8, z - 1, .62, .55, 15.4, stone[2], 10);
    B.plain.cbox(cx, 19.5, z - 1.4, 15, 4.5, 2.4, stone[0]); B.plain.cyl(cx - 4.5, 24, z - 1.4, 1.2, .5, 3, stone[2], 8); B.plain.cyl(cx + 4.5, 24, z - 1.4, 1.2, .5, 3, stone[2], 8); B.plain.cyl(cx, 24, z - 1.4, 1.5, .6, 5, stone[2], 8);
    B.glow.geo(new T.CircleGeometry(2.1, 24), col(0xfff3cf), TR(cx, 21.8, z - .16)); B.plain.cbox(cx, 21.8, z - .13, .18, 1.5, .03, K.trim); B.plain.cbox(cx + .45, 21.7, z - .13, 1, .18, .03, K.trim); Hash.box(x0, x1, z0, z1);
  };
  const cathedral = (x0, x1, z0, z1) => { // Muqaddas Patrik sobori, 5-avenyuga qaragan
    const s = col(0xd9d5cc), cz = (z0 + z1) / 2, x = x0 + 7; B.plain.box(x0 + 4, x1, .15, 20, cz - 13, cz + 13, s);
    B.plain.quad([x0 + 4, 20, cz + 13], [x1, 20, cz + 13], [x1, 32, cz], [x0 + 4, 32, cz], col(0x8f938f)); B.plain.quad([x1, 20, cz - 13], [x0 + 4, 20, cz - 13], [x0 + 4, 32, cz], [x1, 32, cz], col(0x8f938f)); B.plain.quad([x0 + 4, 20, cz - 13], [x0 + 4, 20, cz + 13], [x0 + 4, 32, cz], [x0 + 4, 32, cz], s);
    for (const q of [-1, 1]) { B.plain.box(x0, x0 + 9, .15, 38, cz + q * 14 - 4.5, cz + q * 14 + 4.5, s); B.plain.geo(new T.ConeGeometry(5.4, 32, 8), col(0xc7c4bc), TR(x0 + 4.5, 54, cz + q * 14)); for (let k = 0; k < 3; k++) B.plain.cbox(x0 - .03, 7 + k * 10, cz + q * 14, .1, 6.5, 2, col(0x34383d)); }
    B.glow.geo(new T.CircleGeometry(4, 20), col(0x5a4f8f), TR(x0 + 3.9, 16, cz, -Math.PI / 2)); B.plain.cbox(x0 + 3.9, .15, cz, .2, 7, 4, col(0x4a2f1c)); Hash.box(x0, x1, z0, z1);
  };

  // ---- Kvartallar ----
  const special = {
    '4,4': (a, b, c, d) => { building(a, b, c, d, 172, 2); }, '6,7': grandCentral, '5,4': cathedral,
    '7,7': (a, b, c, d) => { chrysler(a + 22, d - 22); building(a + 44, b, c, d, 62, 4); building(a, a + 44, c, d - 44, 30, 0); },
    '4,8': (a, b, c, d) => { flat(B.grass, a, b, c, d, .19, W, 8); for (let i = 0; i < 26; i++) { const x = rr(a + 2, b - 2), z = rnd() < .5 ? rr(c + 1, c + 8) : rr(d - 8, d - 1); tree(x, z, rr(.9, 1.3)); } }
  };
  const trees = [], tree = (x, z, s) => { trees.push([x, z, s]); Hash.circle(x, z, .35); };
  for (let i = 0; i < 8; i++) for (let j = -3; j < 15; j++) {
    if (j < 0 && i >= 2 && i < 5) continue; // Markaziy park
    const x0 = AX(i) + AH, x1 = AX(i + 1) - AH, z0 = SZ(j) + SH, z1 = SZ(j + 1) - SH; use((x0 + x1) / 2, (z0 + z1) / 2); walk(x0, x1, z0, z1);
    const a = x0 + SW, b = x1 - SW, c = z0 + SW, d = z1 - SW; lot = [a, b, c, d]; { let bd = 1e9; for (const q of DST) { const e = Math.hypot(i + .5 - q.x, (j + .5 - q.z) * .72); if (e < bd) { bd = e; dist = q.k; } } }
    if (i === 4 && j === 12) empire((a + b) / 2, c + 24); else if (special[i + ',' + j]) special[i + ',' + j](a, b, c, d); else {
      const q = rnd(), H = hAt(i, j), free = j >= 0 && j < 12 && !(i > 1 && i < 4 && j > 4 && j < 8), k = !free ? 0 : q < .09 ? 'plaza' : q < .15 ? 'park' : q < .2 ? 'court' : q < .25 ? 'lot' : 0;
      if (k) { open[k](a, b, c, d, H); this.blocks.push([i, j, k]); } else fillLot(a, b, c, d, H);
    }
  }
  this.blocks.push([4, 8, 'park']);
  // Times Square
  this.adsQ = 0; const ad = (n, x, y0, y1, z0, z1, f) => { const u = (n % 4) / 4, v = n < 4 ? .5 : 0, q = [u + .004, v + .008, u + .246, v + .492]; B.ad.quad(...(f > 0 ? [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]] : [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]), W, q); B.plain.box(Math.min(x - f * .9, x - f * .06), Math.max(x - f * .9, x - f * .06), y0 - .5, y1 + .5, z0 - .5, z1 + .5, K.trim, { bottom: true }); };
  let n = 0; for (let j = 5; j < 8; j++) for (const f of [1, -1]) { use(AX(3) - f * 40, SZ(j) + 36); const x = AX(3) - f * 14.6, c = SZ(j) + SH + SW; ad(n++ % 8, x, 8, 24, c + 1, c + 17, f); ad((n + 2) % 8, x, 26, 40, c + 3, c + 17, f); ad(n++ % 8, x, 7, 17, c + 20, c + 30, f); ad((n + 4) % 8, x, 19, 33, c + 19, c + 33, f); ad((n++ + 1) % 8, x, 8, 21, c + 34, c + 47, f); }
  // yuguruvchi yozuv
  const tick = this.ticker = canvasTex(2048, 64, (g, w, h) => { g.fillStyle = '#120803'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb21a'; g.font = '900 46px Overpass,Arial'; g.textBaseline = 'middle'; g.fillText('TIMES SQUARE  *  SALOM, NEW YORK!  *  TAKSI KERAKMI?  *  OQ YO‘L!  *', 14, 36); g.fillStyle = rgb(0, 0, 0, .35); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); }, { repeat: true });
  const tb = new Bag(); for (let j = 5; j < 8; j++) { const z0 = SZ(j) + SH + SW, z1 = z0 + 48; for (const f of [1, -1]) { const x = AX(3) - f * 15.4; tb.quad(...(f > 0 ? [[x, 5, z1], [x, 5, z0], [x, 6.6, z0], [x, 6.6, z1]] : [[x, 5, z0], [x, 5, z1], [x, 6.6, z1], [x, 6.6, z0]]), W, [0, 0, 1, 1]); } }
  scene.add(new T.Mesh(tb.build(), new T.MeshBasicMaterial({ map: tick, vertexColors: true })));

  // ---- Markaziy park ----
  use(-50, -560);
  const px0 = AX(2) + AH, px1 = AX(5) - AH, pz0 = BOUND.z0, pz1 = SZ(0) - SH; walk(px0, px1, pz1 - 5, pz1); flat(B.grass, px0, px1, pz0 - 220, pz1 - 5, .12, W, 10);
  const pcx = (px0 + px1) / 2, pcz = (pz0 + pz1 - 5) / 2, ring = new T.RingGeometry(1, 1.12, 64); ring.rotateX(-Math.PI / 2); ring.scale(104, 1, 74); B.plain.geo(ring, col(0x5b5a5c), TR(pcx, .15, pcz));
  flat(B.plain, pcx - 4, pcx + 4, pcz + 72, pz1 - 4, .16, col(0x5b5a5c)); const lake = new T.CircleGeometry(1, 40); lake.rotateX(-Math.PI / 2); lake.scale(46, 1, 26); const lk = new T.Mesh(lake, M.water); lk.position.set(pcx + 12, .17, pcz); scene.add(lk);
  this.lake = { x: pcx + 12, z: pcz, a: 46, b: 26 };
  for (let i = 0; i < 330; i++) { const x = rr(px0 + 3, px1 - 3), z = rr(pz0 - 200, pz1 - 9), e = Math.hypot((x - pcx) / 110, (z - pcz) / 78); if (z > pz0 && ((e > .9 && e < 1.12) || Math.hypot((x - pcx - 12) / 52, (z - pcz) / 32) < 1 || (Math.abs(x - pcx) < 7 && z > pcz + 60))) continue; tree(x, z, rr(1.1, 1.9)); }
  for (let j = -3; j < 0; j++) for (const i of [2, 5]) walk(i === 2 ? px0 : px1 - 4, i === 2 ? px0 + 4 : px1, SZ(j), SZ(j + 1));
  // ---- Qirg'oqlar ----
  for (const q of [-1, 1]) { const x = q > 0 ? AX(8) + AH : AX(0) - AH - 14; use(x + 7, 0); walk(x, x + 14, SZ(-3), SZ(15)); const rx = q > 0 ? x + 13.6 : x + .4; for (const y of [.7, 1.2]) B.plain.box(rx - .05, rx + .05, y, y + .1, SZ(-3), SZ(15), col(0x39443f), { bottom: true }); for (let z = SZ(-3); z < SZ(15); z += 4) B.plain.cbox(rx, .15, z, .12, 1.15, .12, col(0x39443f)); for (let z = SZ(0); z < SZ(12); z += 15) tree(q > 0 ? x + 9 : x + 5, z + 5, 1); }
  // narigi sohil siluetlari
  for (let i = 0; i < 95; i++) { const e = i % 2, z = rr(-700, 700), h = rr(14, 40) + (rnd() < .25 ? rr(30, 95) : 0), w = rr(18, 40), x = (use(e ? 840 : -860, z), 0) || e ? rr(800, 880) : rr(-900, -820); fbox(pick([2, 3, 4]), x, x + w, 0, h, z, z + w, tintOf()); }
  for (const x of [-960, 860]) B.plain.box(x, x + 160, -1, 1, -900, 900, col(0x6d7355));
  use(-610, 180); // Ozodlik haykali
  { const x = -610, z = SZ(8.5), g = col(0x7fb8a2), y = 26, s = (t, m) => B.plain.geo(t, g, m); B.plain.cyl(x, -1, z, 30, 28, 4, col(0x8b8d72), 11); B.plain.cbox(x, 3, z, 24, 5, 24, stone[1]); B.plain.cbox(x, 8, z, 13, 18, 13, stone[0]);
    s(new T.LatheGeometry([[5, 0], [4.6, 4], [3.9, 12], [3.4, 19], [3.7, 23], [2.6, 26], [1.1, 27.5], [1, 28.5]].map(p => new T.Vector2(...p)), 14), TR(x, y, z)); s(new T.SphereGeometry(1.7, 12, 9), TR(x, y + 30, z)); B.plain.bar([x + .5, y + 24, z + 2.6], [x + 1, y + 38, z + 4.4], 1.3, 1.3, g); B.plain.bar([x + 2, y + 22, z - 2.6], [x + 3.6, y + 18, z - 3.4], 1.4, 1.4, g); B.plain.cbox(x + 4, y + 17, z - 3, .8, 5, 3, g); B.plain.cyl(x + 1, y + 38, z + 4.4, .9, 1.3, 1.2, g, 8); B.glow.geo(new T.SphereGeometry(1.2, 8, 6), col(0xffc04d), TR(x + 1, y + 40.4, z + 4.4)); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; B.plain.bar([x + 1, y + 31, z + Math.sin(a) * 1.5], [x + 1.6, y + 31 + Math.cos(a) * 3.4, z + Math.sin(a) * 4], .3, .3, g); } }
  use(640, -320); // Sharqdagi osma ko'prik
  { const z = SZ(1.5), st = col(0x8d8175), y = 16; B.plain.box(424, 860, y, y + 2, z - 8, z + 8, st, { bottom: true }); for (const x of [530, 740]) { for (const q of [-7, 7]) B.plain.cbox(x, -1, z + q, 5, 62, 4, st); for (const h of [28, 44, 57]) B.plain.cbox(x, h, z, 4, 4, 14, st); } for (const q of [-7, 7]) for (const [a, b, d] of [[424, 530, 1], [530, 740, 0], [740, 860, 2]]) { const f = t => d === 0 ? 20 + 40 * Math.pow(2 * t - 1, 2) : d === 1 ? 20 + 40 * t * t : 60 - 40 * t; for (let k = 0; k < 10; k++) { const t0 = k / 10, t1 = (k + 1) / 10, p = t => [lerp(a, b, t), f(t), z + q]; B.plain.bar(p(t0), p(t1), .6, .6, st); B.plain.bar(p(t0), [lerp(a, b, t0), y + 2, z + q], .18, .18, st); } } }

  // ---- Yo'l chiziqlari ----
  const wh = col(0xd9d7cf), ye = col(0xe0a91a), y = .025;
  for (let i = 0; i < NI; i++) for (let j = -3; j < 15; j++) { use(AX(i), SZ(j) + 36); const x = AX(i), z0 = SZ(j) + SH + 6, z1 = SZ(j + 1) - SH - 6; for (const q of [-.2, .08]) flat(B.mark, x + q, x + q + .12, z0, z1, y, ye); for (const q of [-4.4, 4.4]) for (let z = z0; z < z1 - 3; z += 7) flat(B.mark, x + q - .07, x + q + .07, z, z + 3, y, wh); }
  for (let j = 0; j < NJ; j++) for (let i = 0; i < 8; i++) { use(AX(i) + 50, SZ(j)); const z = SZ(j), x0 = AX(i) + AH + 6, x1 = AX(i + 1) - AH - 6; for (const q of [-.2, .08]) flat(B.mark, x0, x1, z + q, z + q + .12, y, ye); }
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { use(AX(i), SZ(j)); const x = AX(i), z = SZ(j); for (const q of [-1, 1]) { if (i + q >= 0 && i + q < NI) { for (let k = -5.6; k < 6; k += 1.25) flat(B.mark, x + q * 13.1 - 1.5, x + q * 13.1 + 1.5, z + k, z + k + .62, y, wh); flat(B.mark, x + q * 16 - .2, x + q * 16 + .2, q > 0 ? z - 4.8 : z + .3, q > 0 ? z - .3 : z + 4.8, y, wh); } for (let k = -9.8; k < 10; k += 1.35) flat(B.mark, x + k, x + k + .68, z + q * 9.1 - 1.5, z + q * 9.1 + 1.5, y, wh); if (j + q >= 0 && j + q < NJ) flat(B.mark, q > 0 ? x + .3 : x - 8.6, q > 0 ? x + 8.6 : x - .3, z + q * 12 - .2, z + q * 12 + .2, y, wh); } }
  // ko'cha belgilari atlasi
  const names = [...AVE_EN, ...STS.map(s => s + ' St')], sgn = new Bag(); const signTex = canvasTex(512, 1024, g => { names.forEach((t, k) => { const X = (k % 2) * 256, Y = Math.floor(k / 2) * 64; g.fillStyle = '#fff'; g.fillRect(X, Y, 256, 64); g.fillStyle = '#00694b'; g.fillRect(X + 4, Y + 4, 248, 56); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 46; do g.font = `800 ${f--}px Overpass,Arial`; while (g.measureText(t).width > 232); g.fillText(t, X + 128, Y + 36); }); });
  const plate = (k, x, y, z, ax) => { const u = (k % 2) / 2, v = 1 - (Math.floor(k / 2) + 1) / 16, q = [u, v, u + .5, v + 1 / 16], w = 1.35, h = .68; if (ax) { sgn.quad([x - w, y, z + .03], [x + w, y, z + .03], [x + w, y + h, z + .03], [x - w, y + h, z + .03], W, q); sgn.quad([x + w, y, z - .03], [x - w, y, z - .03], [x - w, y + h, z - .03], [x + w, y + h, z - .03], W, q); } else { sgn.quad([x + .03, y, z + w], [x + .03, y, z - w], [x + .03, y + h, z - w], [x + .03, y + h, z + w], W, q); sgn.quad([x - .03, y, z - w], [x - .03, y, z + w], [x - .03, y + h, z + w], [x - .03, y + h, z - w], W, q); } };
  // ---- Svetoforlar ----
  const heads = this.heads = [], pg = col(0x3d4a42), yb = col(0xd9a514);
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) for (let d = 0; d < 4; d++) {
    use(AX(i), SZ(j)); const [fx, fz] = DV[d], [rx, rz] = DV[(d + 1) % 4], ns = d % 2 === 0, hc = ns ? SH : AH, hr = ns ? AH : SH; if (!DV[(d + 2) % 4] || i - fx < 0 || i - fx >= NI || j - fz < 0 || j - fz >= NJ) continue;
    const X = AX(i) + fx * (hc + 1.1), Z = SZ(j) + fz * (hc + 1.1), px = X + rx * (hr + 1), pz = Z + rz * (hr + 1), a = hr - 3.4, hx = X + rx * a, hz = Z + rz * a;
    B.plain.cyl(px, .15, pz, .14, .1, 6.4, pg, 6); B.plain.bar([px, 6.3, pz], [hx, 6.6, hz], .12, .12, pg); B.plain.cbox(hx, 5.2, hz, .46, 1.4, .46, yb); Hash.circle(px, pz, .16);
    for (let c = 0; c < 3; c++) heads.push({ x: hx - fx * .25, y: 6.32 - c * .43, z: hz - fz * .25, r: Math.atan2(-fx, -fz), i, j, ax: ns ? 0 : 1, c });
    if (d === 0 || d === 2) { plate(9 + j, px - rx * 1.6, 5.35, pz, true); plate(i, px, 4.5, pz - fz * 1.6 * -1, false); }
  }
  this.bulbs = new T.InstancedMesh(new T.CircleGeometry(.16, 10), new T.MeshBasicMaterial(), heads.length); heads.forEach((h, k) => { this.bulbs.setMatrixAt(k, TR(h.x, h.y, h.z, h.r)); this.bulbs.setColorAt(k, W); }); this.bulbs.frustumCulled = false; scene.add(this.bulbs);
  // to'siqlar: shimoliy va janubiy avenyu oxirlari
  for (let i = 0; i < NI; i++) for (const q of [-1, 1]) { if (q < 0 && (i === 3 || i === 4)) continue; const z = q > 0 ? SZ(12) + 17 : SZ(0) - 17; use(AX(i), z); for (let k = -4; k <= 4; k++) { const x = AX(i) + k * 2.4; B.plain.cbox(x, .55, z, 2.2, .35, .1, k % 2 ? col(0xf4f0e8) : col(0xf0560e)); B.plain.cbox(x, 1.05, z, 2.2, .35, .1, k % 2 ? col(0xf0560e) : col(0xf4f0e8)); B.plain.cbox(x - .9, 0, z, .1, 1.5, .6, K.trim); } B.glow.cbox(AX(i) - 6, 1.45, z, .3, .3, .2, K.amber); B.glow.cbox(AX(i) + 6, 1.45, z, .3, .3, .2, K.amber); Hash.box(AX(i) - AH, AX(i) + AH, z - .4, z + .4); }

  // ---- Buyumlar: chiroq ustunlari, gidrantlar, urnalar, aravachalar ----
  const P = this.props, prop = (t, x, z, h) => { const o = { k: 'p', t, x, z, h, y: .15, s: 0, i: 0, rx: 0, rz: 0 }; P.push(o); Hash.put(o); };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 13; j++) {
    const x0 = AX(i) + AH, x1 = AX(i + 1) - AH, z0 = SZ(j) + SH, z1 = SZ(j + 1) - SH, last = j === 12;
    if (!last) for (const [x, h] of [[x0 + .7, -Math.PI / 2], [x1 - .7, Math.PI / 2]]) for (const t of [.2, .8]) prop('lamp', x, lerp(z0, z1, t), h);
    prop('lamp', (x0 + x1) / 2, z0 + .7, Math.PI); if (!last) prop('lamp', (x0 + x1) / 2, z1 - .7, 0);
    if (last) continue; prop('hydrant', x0 + .9, lerp(z0, z1, .38), 0); if (rnd() < .7) prop('hydrant', lerp(x0, x1, .72), z1 - .9, 0);
    prop('bin', x1 - 1.1, z1 - 3.6, 0); prop('bin', x0 + 3.6, z0 + 1, 0); if (rnd() < .5) prop('mail', x0 + 1.2, z1 - 6, -Math.PI / 2); if (rnd() < .3) prop('cart', x1 - 2, z0 + 8, Math.PI / 2);
    for (const t of [.14, .3, .62, .88]) if (rnd() < .6) tree(lerp(x0, x1, t), z0 + 1.3, rr(.75, 1)); for (const t of [.14, .36, .62, .88]) if (rnd() < .6) tree(lerp(x0, x1, t), z1 - 1.3, rr(.75, 1));
  }
  const pb = { lamp: new Bag(), hydrant: new Bag(), bin: new Bag(), mail: new Bag(), cart: new Bag() }, gr = col(0x5c6661);
  pb.lamp.cyl(0, 0, 0, .16, .08, 8.2, gr, 7); pb.lamp.bar([0, 8.1, 0], [0, 8.9, 2.6], .09, .09, gr); pb.lamp.cbox(0, 8.8, 2.9, .34, .16, .9, gr); pb.lamp.cbox(0, 8.76, 2.9, .26, .05, .7, col(0xfff2cc));
  pb.hydrant.cyl(0, 0, 0, .19, .16, .62, col(0xb7221a), 9); pb.hydrant.geo(new T.SphereGeometry(.17, 9, 5), col(0xd9d4c8), TR(0, .64, 0)); pb.hydrant.cbox(0, .38, 0, .56, .15, .15, col(0xd9d4c8)); pb.hydrant.cyl(0, 0, 0, .26, .26, .07, K.trim, 9);
  pb.bin.cyl(0, 0, 0, .3, .38, .95, col(0x2e5a41), 10); pb.bin.cyl(0, .95, 0, .32, .3, .1, K.trim, 10);
  pb.mail.cbox(0, .2, 0, .62, .95, .6, col(0x1c4a94)); pb.mail.geo(new T.CylinderGeometry(.31, .31, .6, 12, 1, false, -Math.PI / 2, Math.PI), col(0x1c4a94), new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 1.15, 0)); for (const a of [-.25, .25]) for (const b of [-.24, .24]) pb.mail.cbox(a, 0, b, .07, .2, .07, K.trim); pb.mail.cbox(0, .95, .31, .4, .14, .03, K.white);
  pb.cart.cbox(0, .4, 0, 2, .75, 1, col(0xd3d7da)); pb.cart.cbox(0, .72, .51, 1.7, .3, .02, col(0xd32a1c)); pb.cart.cyl(0, 1.1, 0, .04, .04, 1.4, K.chrome, 6); for (let k = 0; k < 8; k++) pb.cart.geo(new T.CylinderGeometry(.05, 1.6, .55, 1, 1, false, k * Math.PI / 4, Math.PI / 4), k % 2 ? col(0xffc21a) : col(0x1c4fa0), TR(0, 2.6, 0)); wheelBag(pb.cart, .34, .1, 1.02, 0); wheelBag(pb.cart, .34, .1, -1.02, 0);
  this.pim = {}; for (const t in pb) { const l = P.filter(p => p.t === t), im = new T.InstancedMesh(pb[t].build(), M.plainI, l.length); l.forEach((p, k) => { p.i = k; im.setMatrixAt(k, TR(p.x, p.y, p.z, p.h)); }); im.castShadow = t !== 'lamp' || true; im.frustumCulled = false; this.pim[t] = im; scene.add(im); Cull.add(im, t === 'lamp' ? 210 : 100); }
  // chiroqlarning yerdagi nuri (faqat qorong'ida)
  const lp = P.filter(p => p.t === 'lamp'), pg2 = new T.PlaneGeometry(17, 17); pg2.rotateX(-Math.PI / 2); this.pools = new T.InstancedMesh(pg2, new T.MeshBasicMaterial({ map: tx.soft, color: 0xffb765, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }), lp.length); lp.forEach((p, k) => this.pools.setMatrixAt(k, TR(p.x + Math.sin(p.h) * 3, .2, p.z + Math.cos(p.h) * 3))); this.pools.frustumCulled = false; scene.add(this.pools); Cull.add(this.pools, 170);
  const gh = new T.SphereGeometry(.28, 6, 4); this.lampGlow = new T.InstancedMesh(gh, new T.MeshBasicMaterial({ color: 0xffd9a0 }), lp.length); lp.forEach((p, k) => this.lampGlow.setMatrixAt(k, TR(p.x + Math.sin(p.h) * 2.9, 8.7, p.z + Math.cos(p.h) * 2.9))); this.lampGlow.frustumCulled = false; scene.add(this.lampGlow); Cull.add(this.lampGlow, 260); lp.forEach((p, k) => p.pool = k);

  // ---- Daraxtlar ----
  { const tb = new Bag(); tb.cyl(0, 0, 0, .2, .12, 3.2, col(0x4b382b), 6); tb.bar([0, 2.4, 0], [.9, 4, .3], .11, .11, col(0x4b382b)); tb.bar([0, 2.2, 0], [-.7, 3.9, -.5], .11, .11, col(0x4b382b));
    const lb = new Bag(); for (const [x, y, z, r] of [[0, 4.7, 0, 1.75], [1.1, 4, .5, 1.15], [-1, 4.1, -.6, 1.2]]) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + .13 * Math.sin(p.getX(i) * 7 + p.getY(i) * 5 + p.getZ(i) * 9); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * .9, p.getZ(i) * q); } g.computeVertexNormals(); lb.geo(g, W, TR(x, y, z)); }
    const a = new T.InstancedMesh(tb.build(), M.plainI, trees.length), b = new T.InstancedMesh(lb.build(), M.plainC, trees.length), F = [0xd98a1f, 0xc85a1c, 0xe0ad2b, 0x8f9a33, 0x5f7f35, 0xb5401f, 0x76902f].map(col); trees.forEach(([x, z, s], k) => { const m = TR(x, .1, z, rnd() * 6, s); a.setMatrixAt(k, m); b.setMatrixAt(k, m); b.setColorAt(k, pick(F)); }); for (const q of [a, b]) { q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; scene.add(q); Cull.add(q, 230); } this.trees = trees; }
  // ---- Metro kirishlari ----
  for (let k = 0; k < 14; k++) { const i = Math.floor(rnd() * 8), j = Math.floor(rnd() * 12), x = AX(i) + AH + 2.1, z = lerp(SZ(j) + SH, SZ(j + 1) - SH, .56), gn = col(0x1f5a3c); if (Hash.near(x, z, 6, []).some(o => o.k === 'b' && o.metro)) continue; use(x, z);
    flat(B.plain, x - .8, x + .8, z - 2.2, z + 2.2, .165, col(0x0b0b0c)); for (let q = 0; q < 7; q++) flat(B.plain, x - .8, x + .8, z + 2.2 - q * .5 - .3, z + 2.2 - q * .5, .17, new T.Color().setScalar(.3 * Math.pow(.62, q))); for (const e of [-1, 1]) { for (const y of [.35, .75, 1.15]) B.det.cbox(x + e * .85, y, z, .06, .06, 4.5, gn); for (let q = -4; q <= 4; q++) B.det.cbox(x + e * .85, .15, z + q * .55, .05, 1.1, .05, gn); B.plain.cyl(x + e * .85, .15, z + 2.3, .07, .06, 2.5, gn, 8); B.glow.geo(new T.SphereGeometry(.21, 14, 10), col(0x46d17f), TR(x + e * .85, 2.85, z + 2.3)); } B.plain.cbox(x, .15, z - 2.3, 1.76, 1.15, .08, gn); B.plain.cbox(x, 2.05, z + 2.3, 1.7, .42, .07, K.trim); B.glow.cbox(x - .45, 2.14, z + 2.35, .24, .24, .03, col(0xffc21a)); B.glow.cbox(x - .1, 2.14, z + 2.35, .24, .24, .03, col(0xe5382b)); B.glow.cbox(x + .25, 2.14, z + 2.35, .24, .24, .03, col(0x2f7de1)); Hash.box(x - .9, x + .9, z - 2.4, z + 2.4).metro = 1; }
  // ---- Bug' quvurlari ----
  this.stacks = []; for (const [i, j] of [[3, 6.5], [3, 4.5], [4, 7.5], [2, 6.5], [5, 5.5], [6, 8.5], [4, 2.5], [1, 5.5], [7, 6.5], [5, 9.5]]) { const x = AX(i), z = SZ(j) + 4; use(x, z); for (let k = 0; k < 6; k++) B.plain.cyl(x, k * .42, z, .34, .34, .42, k % 2 ? col(0xf3efe6) : col(0xee5a12), 12); B.plain.cbox(x, 0, z, 1.1, .12, 1.1, K.trim); Hash.circle(x, z, .4); this.stacks.push({ x, y: 2.6, z }); }

  // ---- Parkovkadagi mashinalar ----
  const pk = this.parked, place = (x, z, h) => { const t = pick(['sedan', 'sedan', 'suv', 'suv', 'sedan', 'truck', 'taxi']); pk.push({ x, z, h, t, c: t === 'taxi' ? col(0xffb400) : col(pick(PAINTS)) }); };
  for (let i = 0; i < NI; i++) for (let j = 0; j < 12; j++) for (const q of [-1, 1]) for (let z = SZ(j) + SH + 13; z < SZ(j + 1) - SH - 11; z += 7.2) if (rnd() < .3 && !(i === 3 && j > 4 && j < 8)) place(AX(i) + q * 9.7, z, q > 0 ? Math.PI : 0);
  for (let j = 0; j < NJ; j++) for (let i = 0; i < 8; i++) for (const q of [-1, 1]) for (let x = AX(i) + AH + 13; x < AX(i + 1) - AH - 11; x += 7.2) if (rnd() < .4) place(x, SZ(j) + q * 5.85, q > 0 ? Math.PI / 2 : -Math.PI / 2);

  // ---- Meshlar ----
  const add = (g, m, cs, rs) => { const x = new T.Mesh(g, m); x.castShadow = cs; x.receiveShadow = rs; x.matrixAutoUpdate = false; if (m === M.walk || m === M.mark || m === M.grass) x.layers.set(1); scene.add(x); return x; };
  for (const [key, b] of chunks) { const mk = (bag, m, cs, rs) => bag.p.length ? add(bag.build(), m, cs, rs) : null; b.fac.forEach((q, i) => mk(q, fac[i], true, true)); mk(b.shop, M.shop, true, true); mk(b.walk, M.walk, false, true); mk(b.plain, M.plain, true, true); mk(b.glow, M.glow); mk(b.ad, M.ad); mk(b.grass, M.grass, false, true); mk(b.mark, M.mark, false, true);
    mk(b.tube, M.tube); const ne = mk(b.neon, Glow.neonMat); if (ne) ne.renderOrder = 7;
    const d = mk(b.det, M.plain, true, true); if (d) { const [x, z] = key.split(',').map(Number); this.det.push([d, x * 200 - 900, z * 216 - 972]); } }
  add(sgn.build(), new T.MeshLambertMaterial({ map: signTex, vertexColors: true, emissiveMap: signTex, emissive: 0x555555 }), false, false);
  const gg = new T.PlaneGeometry(850, SZ(15) - SZ(-3)); gg.rotateX(-Math.PI / 2); const uv = gg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 42, uv.getY(i) * 64); const gm = new T.Mesh(gg, M.road); gm.position.z = (SZ(15) + SZ(-3)) / 2; gm.receiveShadow = true; gm.layers.set(1); scene.add(gm);
  const wg = new T.PlaneGeometry(4000, 4000); wg.rotateX(-Math.PI / 2); const wu = wg.attributes.uv; for (let i = 0; i < wu.count; i++) wu.setXY(i, wu.getX(i) * 160, wu.getY(i) * 160); const wm = new T.Mesh(wg, M.water); wm.position.y = -1.4; wm.layers.set(1); lk.layers.set(1); this.pools.layers.set(1); scene.add(wm);
  // neon nurining yerga tushishi
  { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); M.spill = M.spill || new T.MeshBasicMaterial({ map: tx.soft, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }); for (const [k, c] of [[-1, '#ff5a4a'], [1, '#4aa8ff'], [-1, '#ffd23d'], [1, '#ff4fd0'], [-1, '#4affc0'], [1, '#ffb040']].map((q, i) => [q[0] * 8 + AX(3), q[1], i])) for (let j = 5; j < 8; j++) spill.push([k + rr(-3, 3), SZ(j) + rr(14, 58), 26, hx(c), .22]);
    const im = this.spill = new T.InstancedMesh(g, M.spill, spill.length); spill.forEach(([x, z, s, c, a], i) => { im.setMatrixAt(i, TR(x, .19, z, 0, s)); im.setColorAt(i, c.clone().multiplyScalar(a)); }); im.frustumCulled = false; im.layers.set(1); scene.add(im); Cull.add(im, 170); }
  // chiroq va svetofor halqalari
  scene.add(Glow.points(lp.length + heads.length / 3)); const lc = new T.Color(1, .78, .5); this.lamps = lp; this.neons = spill.map(([x, z, s, c, a]) => ({ x, z, c, a })); lp.forEach(p => { p.lx = p.x + Math.sin(p.h) * 2.9; p.lz = p.z + Math.cos(p.h) * 2.9; }); lp.forEach(p => p.halo = Glow.add(p.x + Math.sin(p.h) * 2.9, 8.65, p.z + Math.cos(p.h) * 2.9, 4.2, lc)); this.sigHalo = Glow.n; for (let k = 0; k < heads.length; k += 3) Glow.add(heads[k].x + Math.sin(heads[k].r) * .1, 6, heads[k].z + Math.cos(heads[k].r) * .1, 1.9, W);
};

City.lod = function (P, far) { for (const [m, x, z] of this.det) m.visible = Math.max(Math.abs(P.x - x) - 100, Math.abs(P.z - z) - 108) < far; };
City.lightState = (i, j, ax, t) => { const q = (t + ((i + j + ax) & 1) * 11) % 22; return q < 8.5 ? 0 : q < 10.5 ? 1 : 2; }; // 0 yashil, 1 sariq, 2 qizil
City.updateBulbs = function (t) {
  const k = [this.lightState(0, 0, 0, t), this.lightState(1, 0, 0, t)], key = k.join(); if (key === this._bk) return; this._bk = key;
  const on = [new T.Color(1, .05, .02), new T.Color(1, .62, 0), new T.Color(.05, 1, .35)], off = [col(0x3a0b08), col(0x3a2a06), col(0x062e12)];
  const hc = [[1, .08, .04], [1, .6, .05], [.1, 1, .45]];
  this.heads.forEach((h, n) => { const s = k[(h.i + h.j + h.ax) & 1], lit = 2 - s; if (h.c === lit) { const q = this.sigHalo + Math.floor(n / 3); Glow.P[q * 3 + 1] = h.y; Glow.C.set(hc[lit], q * 3); } this.bulbs.setColorAt(n, h.c === lit ? on[h.c] : off[h.c]); }); this.bulbs.instanceColor.needsUpdate = true;
};
City.hitProp = function (p, vx, vz, sp) {
  p.s = 1; p.t0 = 0; const l = Hash.m.get(Hash.key(p.x, p.z)), k = l.indexOf(p); if (k >= 0) l.splice(k, 1);
  p.vx = vx * 1.05; p.vz = vz * 1.05; p.vy = 2 + sp * .16; p.ax = vz / (sp || 1); p.az = -vx / (sp || 1); p.a = 0; p.ox = p.x; p.oz = p.z; this.active.push(p);
  if (p.t === 'lamp') { Glow.S[p.halo] = 0; const z = new T.Matrix4().makeScale(0, 0, 0); this.pools.setMatrixAt(p.pool, z); this.lampGlow.setMatrixAt(p.pool, z); this.pools.instanceMatrix.needsUpdate = this.lampGlow.instanceMatrix.needsUpdate = true; }
};
City.updateProps = function (dt) {
  for (let n = this.active.length - 1; n >= 0; n--) {
    const p = this.active[n]; p.t0 += dt;
    if (p.t === 'lamp') p.a = Math.min(Math.PI / 2 - .02, p.a + dt * (.5 + p.a * 5)); else if (p.vy || p.y > .2) { p.vy -= 14 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.a += dt * 7; if (p.y < .2) { p.y = .2; p.vy = Math.abs(p.vy) > 1.6 ? -p.vy * .4 : 0; p.vx *= .55; p.vz *= .55; if (!p.vy) p.a = Math.PI / 2; } }
    const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(p.ax, 0, p.az).normalize(), p.a).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, p.h, 0)));
    const im = this.pim[p.t]; im.setMatrixAt(p.i, new T.Matrix4().compose(new T.Vector3(p.x, p.y, p.z), q, new T.Vector3(1, 1, 1))); im.instanceMatrix.needsUpdate = true;
    if (p.t0 > (p.t === 'hydrant' ? 20 : 4)) this.active.splice(n, 1);
  }
};
