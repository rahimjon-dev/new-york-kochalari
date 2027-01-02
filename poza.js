// Tayyor holatlar: safda turish, chest, qurol ushlash, qasam. Ko'chadagi odamlarga teksturaga yoziladi, qahramonga suyakka qo'yiladi
const Poza = {
  N: { saf: 0, chest: 1, ot: 2, qur: 3, qas: 4 }, BOSH: 256, H: 264,
  // qo'l nuqtalari: x chapga (+), y balandlik, z oldinga; ikkinchisi tirsak yo'nalishi
  Q: { saf: { L: [.235, .8, .03, .5, 0, -1], R: [-.235, .8, .03, -.5, 0, -1] }, chest: { L: [.235, .8, .03, .5, 0, -1], R: [-.1, 1.69, .13, -1, -.15, -.1] }, ot: { L: [.03, 1.42, .5, .5, -1, 0], R: [-.1, 1.38, .22, -1, -.6, -.2] }, qur: { L: [.14, 1.3, .28, 1, -1, -.2], R: [-.17, 1.04, .22, -1, -.6, -.5] }, qas: { L: [.14, 1.17, .36, 1, -1, -.2], R: [-.14, 1.17, .36, -1, -1, -.2] } },
  yoz(B, I, W, D, nom) {
    const q = this.Q[nom]; for (const a of ['L', 'R']) { const v = q[a], e = a === 'L' ? 1 : -1; Odam.ik(B[I[a + ' UpperArm']], B[I[a + ' Forearm']], B[I[a + ' Hand']], W(new T.Vector3(v[0], v[1], v[2])), D(new T.Vector3(v[3], v[4], v[5]))); if (nom === 'ot') { Odam.ik(B[I[a + ' Thigh']], B[I[a + ' Calf']], B[I[a + ' Foot']], W(new T.Vector3(e * .12, .1, e * .16)), D(new T.Vector3(e * .1, 0, 1))); continue; } Odam.ik(B[I[a + ' Thigh']], B[I[a + ' Calf']], B[I[a + ' Foot']], W(new T.Vector3(e * .075, .1, -.03)), D(new T.Vector3(e * .1, 0, 1))); }
  },
  bake(r, D, W) {
    const c = r.clip.idle, S = new T.Matrix4(), g = new T.Group(); for (const nom in this.N) {
      const B = []; while (g.children.length) g.remove(g.children[0]); for (let i = 0; i < r.n; i++) { const b = new T.Bone(); b.quaternion.fromArray(c.q, i * 4).normalize(); if (r.par[i] < 0) { b.position.fromArray(c.p); g.add(b); } else { b.position.fromArray(r.rp, i * 3); B[r.par[i]].add(b); } B.push(b); } g.updateMatrixWorld(true);
      this.yoz(B, r.ix, v => v, v => v, nom); g.updateMatrixWorld(true); const y = this.BOSH + this.N[nom]; for (let i = 0; i < r.n; i++) { const e = S.multiplyMatrices(B[i].matrixWorld, r.inv[i]).elements, o = (y * W + i * 3) * 4; for (let z = 0; z < 3; z++) for (let x = 0; x < 4; x++) D[o + z * 4 + x] = e[x * 4 + z]; }
    }
  }
};
// avtomat modeli: o'q yo'li +z, dastasi nol nuqtada
const Qurol = {
  geo() { if (this.g) return this.g; const b = new Bag(), t = col(0x1c1d1f), y = col(0x7a4320), m = col(0x2c2a28); b.cbox(0, -.01, .1, .034, .062, .3, t); b.cbox(0, .05, .1, .03, .022, .26, m); b.bar([0, .03, .22], [0, .03, .68], .016, .016, t); b.cbox(0, .0, .32, .042, .045, .2, y); b.cbox(0, .046, .31, .03, .028, .17, y); b.bar([0, -.03, -.01], [0, -.12, -.05], .03, .042, y); b.bar([0, .0, -.05], [0, -.05, -.32], .034, .05, y); b.cbox(0, -.12, -.33, .034, .13, .03, y); let p = [0, -.01, .15]; for (const q of [[0, -.08, .165], [0, -.14, .195], [0, -.19, .24]]) { b.bar(p, q, .026, .05, m); p = q; } b.cbox(0, .03, .62, .012, .055, .014, t); b.cbox(0, .07, .2, .024, .022, .03, t); b.bar([0, .012, .66], [0, .012, .74], .022, .022, t); return this.g = b.build(); },
  mesh() { const m = new T.Mesh(this.geo(), City.mats.plain); m.castShadow = true; m.layers.enable(1); m.visible = false; return m; },
  // odam pozasiga qarab joylash: o'ng qo'ldan chap qo'lga yo'nalgan
  qoy(m, x, y, z, h, nom) { const q = Poza.Q[nom], a = new T.Vector3(...q.R), b = new T.Vector3(...q.L), M = TR(x, y, z, h); if (nom === 'ot') { a.set(-.05, 1.43, .24); b.set(-.05, 1.43, .7); } else { a.z += .05; b.z += .05; } a.applyMatrix4(M); b.applyMatrix4(M); m.visible = true; m.position.copy(a); m.lookAt(b); }
};
// Mashq oynasi: harbiy xizmat, tez yordam va boshqa ishlardagi kichik o'yinlar tugmalari
const Mashq = {
  on: false, B: [],
  och(nom, matn = '', uz) { const $ = i => document.getElementById(i); this.on = true; this.ot = null; $('mashq').hidden = false; $('mashq').className = uz || ''; document.body.classList.add('mashqda'); $('mqn').textContent = nom; this.matn(matn); this.rasm(''); this.tugma([]); this.vaqt(0); },
  matn(t, c = '') { const e = document.getElementById('mqt'); if (e.textContent !== t) e.textContent = t; if (e.className !== c) e.className = c; },
  rasm(h) { document.getElementById('mqr').innerHTML = h; }, vaqt(k) { const e = document.getElementById('mqv'); e.style.transform = `scaleX(${clamp(k, 0, 1).toFixed(3)})`; },
  // tugmalar: [matn, ish, qo'shimcha html]
  tugma(L) { const g = document.getElementById('mqg'); g.textContent = ''; this.B = L; L.forEach(([t, f, h], i) => { const b = document.createElement('button'); if (h) b.insertAdjacentHTML('beforeend', h); const s = document.createElement('span'); s.textContent = t; const k = document.createElement('kbd'); k.textContent = i + 1; b.append(s, k); b.onclick = () => { b.blur(); f(b); }; g.append(b); }); },
  yop() { if (!this.on) return; this.on = false; this.B = []; this.ot = null; document.getElementById('mashq').hidden = true; document.body.classList.remove('mashqda'); }
};
addEventListener('keydown', e => { if (!Mashq.on || e.repeat || document.body.classList.contains('menu') || Savol.ochiq) return; const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (m) { e.stopImmediatePropagation(); e.preventDefault(); const b = document.getElementById('mqg').children[m[1] - 1]; if (b) b.click(); } else if (Mashq.ot && (e.code === 'Space' || e.code === 'Enter')) { e.stopImmediatePropagation(); e.preventDefault(); Mashq.ot(); } }, true);
