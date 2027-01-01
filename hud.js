// O'yin paneli: tezlik, belgi, hamyon, navigatsiya, manzil belgisi
const HUD = {
  dial: null, rpm: 0,
  gear(P) { const s = P.sp, g = s < 9 ? 0 : s < 18 ? 1 : s < 29 ? 2 : s < 42 ? 3 : 4, lo = [0, 7, 15, 25, 37][g], hi = [10, 19, 30, 43, 66][g]; return { g, r: clamp((s - lo) / (hi - lo), 0, 1) }; },
  build() { this.gz = document.getElementById('gaz'); this.gu = document.getElementById('gazb'); this.ar = document.getElementById('rpmb'); this.sp = document.getElementById('speed'); this.tl = document.getElementById('tl'); this.li = document.getElementById('lim'); },
  draw(P, key, dt, o, R) {
    const q = this.gear(P), tg = P.sp < .6 && !key.up ? .9 : P.vf < -.5 ? 1 + Math.min(4, P.sp * .35) : 1 + q.r * 5.7 + (key.up ? .45 : 0); this.rpm += (tg - this.rpm) * (1 - Math.exp(-dt * 9)); this.ar.style.transform = `scaleX(${(1 - clamp(this.rpm / 8, 0, 1)).toFixed(3)})`;
    const v = Math.round(P.sp * 3.6); o.set('kmh', '' + v); o.set('gear', P.vf < -.5 ? 'R' : P.sp < .6 && !key.up ? 'N' : '' + (q.g + 1)); for (const [id, v] of [['tHand', key.hand], ['tSlip', P.slide && P.sp > 3], ['tLamp', o.night]]) if (this[id] !== !!v) { this[id] = !!v; document.getElementById(id).classList.toggle('on', !!v); }
    if (R.gaz !== undefined) { const g = Math.round(R.gaz * 100); if (this.gv !== g) { this.gv = g; this.gu.style.transform = `scaleX(${g / 100})`; this.gz.classList.toggle('kam', g <= 15); this.gz.setAttribute('aria-label', 'Gaz ' + g + '%'); } }
    const L = R.lim; if (this.lv !== L) { this.lv = L; this.li.hidden = !L; if (L) this.li.textContent = L; } const ov = !!L && v > L + 5; if (this.ov !== ov) { this.ov = ov; this.sp.classList.toggle('over', ov); } const w = R.warn || 0; if (this.wn !== w) { this.wn = w; this.tl.hidden = !w; this.tl.className = 'c' + w; }
  },
  // yo'nalish bo'yicha keyingi burilish
  turn(path, back) {
    if (back) return { k: 'back', d: 0, n: '' }; const t = path.turns && path.turns[0]; if (t) return t; let s = 0; for (let i = 1; i < path.length; i++) s += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); return { k: 'fwd', d: s, n: '' };
  },
  ARROW: { left: 'M34 42V26a8 8 0 0 0-8-8H11M19 8 9 18l10 10', right: 'M14 42V26a8 8 0 0 1 8-8h15M29 8l10 10-10 10', fwd: 'M24 42V9M13 20 24 8l11 12', back: 'M34 42V20a10 10 0 0 0-20 0v14M5 26l9 10 9-10' },
  // dunyo nuqtasini ekranda ko'rsatish; ko'rinmasa chetga suriladi
  mark(cam, s, P, green) {
    const e = document.getElementById('way'); if (!s) { if (!e.hidden) e.hidden = true; return; } const v = new T.Vector3(s.x, 7.6, s.z).applyMatrix4(cam.matrixWorldInverse), W = innerWidth, H = innerHeight, bh = v.z > -.5, f = H / 2 / Math.tan(cam.fov * Math.PI / 360); let x = v.x / Math.max(.5, Math.abs(v.z)) * f, y = -v.y / Math.max(.5, Math.abs(v.z)) * f; if (bh) { x = (v.x < 0 ? -1 : 1) * W; y = 0; }
    const mx = W / 2 - 46, t = H * .3, off = Math.abs(x) > mx; x = clamp(x, -mx, mx); y = clamp(y, -H * .17, t * .4); if (off) y = -H * .02; e.hidden = false; e.className = (green ? 'g ' : '') + (off ? x < 0 ? 'l' : 'r' : ''); e.style.transform = `translate(${(W / 2 + x).toFixed(1)}px,${(H / 2 + y).toFixed(1)}px) translate(-50%,-50%)`; const d = Math.round(Math.hypot(s.x - P.x, s.z - P.z)); if (this.wd !== d) { this.wd = d; document.getElementById('wayd').textContent = d + ' m'; }
  }
};
