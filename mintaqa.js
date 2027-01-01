// O'yin boshlanadigan to'rt hudud: tanlash oynasi va joylarni hududga ajratish
const MINTAQA = [
  { id: 'bozor', surat: 'bozor', nom: 'Katta bozor', x: -853, z: -500, k: .34, izoh: 'Dehqon bozori, SAG Premium, Sherxon, jome masjidi' },
  { id: 'skver', surat: 'kichkina', nom: 'Kichkina bozor, Kirpichniy, Skver', x: 783, z: 130, k: .34, izoh: 'Skver City, Kichkina bozor, 24-maktab, Sport maktabi', nuq: [[824, 122], [1053, 144], [2038, 478]] },
  { id: 'pakana', surat: 'pakana', nom: 'Pakana', x: -8990, z: -4765, k: .24, izoh: 'Pakana masjidi, 555 kafesi, metan zapravka, 6-maktab', nuq: [[-9300, -4765], [-7300, -5000]] },
  { id: 'stansiya', surat: 'vokzal', nom: 'Mirzalar, Bobur, Stansiya', x: -1409, z: -1000, rx: -2440, rz: -1000, k: .19, izoh: 'Temir yo‘l vokzali, Mirzolar choyxonasi, 7-maktab', nuq: [[-1409, -1022], [-2632, -722], [-3481, -1277]] }];
const Mintaqa = {
  cur: null, get(id) { return MINTAQA.find(m => m.id === id) || null; },
  // joy qaysi hududga tegishli: eng yaqin markaz, lekin juda uzoq bo'lmasa
  of(x, z) { let b = null, bd = 1e9; for (const m of MINTAQA) for (const [a, c] of m.nuq || [[m.x, m.z]]) { const d = Math.hypot(a - x, c - z) / (m.R || 1); if (d < bd) { bd = d; b = m; } } return bd < 1800 ? b : null; },
  // go(m) - tanlangan hududga o'tkazadi, false qaytarsa oyna yopilmaydi
  open(G, first, go) {
    const $ = i => document.getElementById(i), box = $('mint'), L = $('mintl'); L.textContent = ''; box.hidden = false; $('mintx').hidden = first; document.body.classList.add('mint');
    const C = MINTAQA.map((m, i) => { const b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('b'), s = document.createElement('span'), r = document.createElement('i'); r.style.backgroundImage = `url(${Surat.url(m.surat)})`; r.append(c); t.textContent = m.nom; s.textContent = m.izoh; b.append(r, t, s); b.setAttribute('aria-pressed', !!this.cur && this.cur.id === m.id); b.onclick = () => { if (go(m) === false) return; this.cur = m; this.yop(); }; L.append(b); return [c, m]; });
    const chiz = () => { const d = Math.min(2, devicePixelRatio || 1); for (const [c, m] of C) { const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w || !h || (c.width === w && c.height === h)) continue; c.width = w; c.height = h; G.rasm(c, m.x, m.z, m.k * d * .7); } }; chiz(); this.rs = chiz; addEventListener('resize', chiz); $('mintx').onclick = () => this.yop(); if (!matchMedia('(pointer:coarse)').matches) (L.querySelector('[aria-pressed=true]') || L.firstChild).focus({ preventScroll: true });
  },
  yop() { document.getElementById('mint').hidden = true; document.body.classList.remove('mint'); removeEventListener('resize', this.rs); document.activeElement && document.activeElement.blur(); }
};
