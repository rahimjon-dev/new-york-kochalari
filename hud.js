// O'yin paneli: spidometr, taksometr, navigatsiya, manzil belgisi
const HUD = {
  dial: null, rpm: 0,
  gear(P) { const s = P.sp, g = s < 9 ? 0 : s < 18 ? 1 : s < 29 ? 2 : s < 42 ? 3 : 4, lo = [0, 7, 15, 25, 37][g], hi = [10, 19, 30, 43, 66][g]; return { g, r: clamp((s - lo) / (hi - lo), 0, 1) }; },
  A0: -130, A1: 130, // shkala burchaklari
  build() {
    const pt = (r, a) => { const q = a * Math.PI / 180; return [(Math.sin(q) * r).toFixed(2), (-Math.cos(q) * r).toFixed(2)]; }, arc = (r, a, b) => `M${pt(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(r, b)}`, an = v => lerp(this.A0, this.A1, v / 8); let t = '';
    for (let i = 0; i <= 40; i++) { const m = i % 5 === 0, a = an(i / 5), p = pt(m ? 76 : 81, a), q = pt(88, a); t += `<path d="M${p}L${q}" stroke="${i >= 33 ? '#ff5a48' : '#fff'}" stroke-width="${m ? 3 : 1.4}" opacity="${m ? 1 : .6}"/>`; if (m) { const n = pt(65, a); t += `<text x="${n[0]}" y="${+n[1] + 5}" fill="${i >= 33 ? '#ff8a7c' : '#fff'}">${i / 5}</text>`; } }
    document.getElementById('dial').innerHTML = `<circle r="97" fill="#14110d" fill-opacity=".86" stroke="#fff" stroke-width="3"/><path d="${arc(92, an(6.6), an(8))}" stroke="#e5382b" stroke-width="5" fill="none"/><path id="rpmarc" d="${arc(92, this.A0, this.A1)}" pathLength="100" stroke="#ffc21a" stroke-width="5" fill="none" stroke-dasharray="0 200"/><g font-size="14" text-anchor="middle" font-weight="800">${t}</g><g id="needle"><path d="M-2.6 0L-.9-79h1.8L2.6 0z" fill="#ffc21a"/><path d="M0-79V-52" stroke="#fff" stroke-width="1.6"/></g><circle r="44" fill="#14110d"/>`;
    this.nd = document.getElementById('needle'); this.ar = document.getElementById('rpmarc');
  },
  draw(P, key, dt, o) {
    const q = this.gear(P), tg = P.sp < .6 && !key.up ? .9 : P.vf < -.5 ? 1 + Math.min(4, P.sp * .35) : 1 + q.r * 5.7 + (key.up ? .45 : 0); this.rpm += (tg - this.rpm) * (1 - Math.exp(-dt * 9)); const r = clamp(this.rpm, 0, 8);
    this.nd.setAttribute('transform', `rotate(${lerp(this.A0, this.A1, r / 8).toFixed(1)})`); this.ar.setAttribute('stroke-dasharray', `${(r / 8 * 100).toFixed(1)} 200`);
    o.set('kmh', '' + Math.round(P.sp * 3.6)); o.set('gear', P.vf < -.5 ? 'R' : P.sp < .6 && !key.up ? 'N' : '' + (q.g + 1)); for (const [id, v] of [['tHand', key.hand], ['tSlip', P.slide && P.sp > 3], ['tLamp', o.night]]) if (this[id] !== !!v) { this[id] = !!v; document.getElementById(id).classList.toggle('on', !!v); }
  },
  // yo'nalish bo'yicha keyingi burilish
  turn(path, back) {
    if (back) return { k: 'back', d: 0, n: '' }; let s = 0; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], c = path[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); s += l; if (!c) break; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, m = Math.hypot(c[0] - b[0], c[1] - b[1]), wx = (c[0] - b[0]) / m, wz = (c[1] - b[1]) / m; if (m < 12 || ux * wx + uz * wz > .75) continue; const right = -uz * wx + ux * wz > 0; return { k: right ? 'right' : 'left', d: s, n: Math.abs(wx) > Math.abs(wz) ? STS[clamp(Math.round((b[1] + 432) / 72), 0, 12)] + '-ko‘cha' : AVES[clamp(Math.round((b[0] + 400) / 100), 0, 8)] }; }
    return { k: 'fwd', d: s, n: '' };
  },
  ARROW: { left: 'M34 42V26a8 8 0 0 0-8-8H11M19 8 9 18l10 10', right: 'M14 42V26a8 8 0 0 1 8-8h15M29 8l10 10-10 10', fwd: 'M24 42V9M13 20 24 8l11 12', back: 'M34 42V20a10 10 0 0 0-20 0v14M5 26l9 10 9-10' },
  // dunyo nuqtasini ekranda ko'rsatish; ko'rinmasa chetga suriladi
  mark(cam, s, P, green) {
    const e = document.getElementById('way'); if (!s) { if (!e.hidden) e.hidden = true; return; } const v = new T.Vector3(s.x, 7.6, s.z).applyMatrix4(cam.matrixWorldInverse), W = innerWidth, H = innerHeight, bh = v.z > -.5, f = H / 2 / Math.tan(cam.fov * Math.PI / 360); let x = v.x / Math.max(.5, Math.abs(v.z)) * f, y = -v.y / Math.max(.5, Math.abs(v.z)) * f; if (bh) { x = (v.x < 0 ? -1 : 1) * W; y = 0; }
    const mx = W / 2 - 46, t = H * .3, off = Math.abs(x) > mx; x = clamp(x, -mx, mx); y = clamp(y, -H * .17, t * .4); if (off) y = -H * .02; e.hidden = false; e.className = (green ? 'g ' : '') + (off ? x < 0 ? 'l' : 'r' : ''); e.style.transform = `translate(${(W / 2 + x).toFixed(1)}px,${(H / 2 + y).toFixed(1)}px) translate(-50%,-50%)`; const d = Math.round(Math.hypot(s.x - P.x, s.z - P.z)); if (this.wd !== d) { this.wd = d; document.getElementById('wayd').textContent = d + ' m'; }
  }
};
