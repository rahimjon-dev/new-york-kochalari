// Bank: faqat omonat. Kredit ataylab yo'q
const Bank = {
  H: null, o: 0, f: 0, t: 0, FOIZ: .02, DAVR: 600, CHEG: 60000, // har 10 daqiqa o'yin vaqtida 2%, lekin 60 000 so'mdan ko'p emas
  init(H) { this.H = H; this.o = Math.max(0, Math.round(+H.store.get('omonat', 0) || 0)); this.f = Math.max(0, +H.store.get('omonatf', 0) || 0); this.och = H.store.get('hisob', '0') === '1'; for (const p of H.pois) if (p.kind === 'bank') Ish.joy(p.x, p.z, 13, 'Bankka kirish', () => { if (!this.och) { this.och = true; H.store.set('hisob', '1'); H.toast('Hisob ochildi. Endi omonat telefonda ham ishlaydi', 2.8); } H.phone().show('bank'); }); },
  saqla() { const s = this.H.store; s.set('omonat', this.o); s.set('omonatf', Math.round(this.f)); },
  qosh(v) { const H = this.H; v = Math.min(v, H.money()); if (v <= 0) return H.toast('Pul yo‘q', 1.4); H.pay(-v); this.o += v; this.saqla(); H.cash(); H.toast('Omonatga qo‘yildi: ' + H.som(v) + ' so‘m', 2); },
  ol(v) { const H = this.H; v = Math.min(v, this.o); if (v <= 0) return H.toast('Omonat bo‘sh', 1.4); this.o -= v; H.pay(v); this.saqla(); H.cash(); H.toast('Omonatdan olindi: ' + H.som(v) + ' so‘m', 2); },
  foyda() { return Math.min(this.CHEG, Math.round(this.o * this.FOIZ / 100) * 100); },
  doim(dt) { if (this.o <= 0) return; this.f += dt; this.t += dt; if (this.t > 15) { this.t = 0; this.saqla(); } if (this.f > this.DAVR) { this.f = 0; const v = this.foyda(); this.o += v; this.saqla(); if (v) this.H.toast('Bank: omonatga +' + this.H.som(v) + ' so‘m qo‘shildi', 2.6); } },
  yaqin() { const H = this.H, A = H.A(); return H.pois.filter(p => p.kind === 'bank').reduce((a, b) => Math.hypot(b.x - A.x, b.z - A.z) < Math.hypot(a.x - A.x, a.z - A.z) ? b : a); }
};
Ish.R.push({ k: 'bank', nom: 'Bank', init: H => Bank.init(H), doim: dt => Bank.doim(dt), boshla: () => null });
ILOVA.push({
  k: 'bank', nom: 'Bank', c: '#0a7d5a', f: '#fff', ic: 'M4 9l8-5 8 5M5 9h14M6.500 12v5M10 12v5M14 12v5M17.500 12v5M4 20h16',
  view(u) {
    const B = Bank, m = B.H.money(); if (!B.och) return '<div class="card"><b>Hisobingiz yo‘q</b><span>Hisob ochish uchun bankka bir marta boring.</span></div>' + u.xm('yol', 'Bankka yo‘l: ' + B.yaqin().name);
    const q = (k, max) => [10000, 50000, 200000].map(v => u.xm(k + ':' + v, u.som(v), max < v)).join('') + u.xm(k + ':hamma', 'Hammasi', max <= 0);
    return `<div class="card"><b>${u.som(B.o)}</b><span>Omonatingiz. Yoningizdagi pul: ${u.som(m)}</span></div><small>Har 10 daqiqada 2% qo‘shiladi${B.o ? ', keyingisi ' + Math.max(1, Math.ceil((B.DAVR - B.f) / 60)) + ' daqiqadan keyin: +' + u.som(B.foyda()) : ''}. Bank kredit bermaydi.</small><small>Omonatga qo‘yish</small><div class="tort">${q('q', m)}</div><small>Omonatdan olish</small><div class="tort">${q('o', B.o)}</div>`;
  },
  bos(v) { if (v === 'yol') { Bank.H.way(Bank.yaqin()); return true; } const [k, n] = v.split(':'), s = n === 'hamma' ? Infinity : +n; k === 'q' ? Bank.qosh(s) : Bank.ol(s); }
});
