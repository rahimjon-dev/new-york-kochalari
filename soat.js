// Soat: Quvasoyning haqiqiy vaqti (UTC+5), hafta kuni, harorat va quyosh chiqish-botishi
const Soat = {
  KUN: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'], OY: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  // oylik o'rtacha harorat (internet bo'lmasa taxmin uchun)
  ORT: [0, 3, 9, 16, 21, 26, 28, 26, 21, 14, 7, 2], BOSH: { day: 750, oltin: 1050, sunset: 1140, night: 1320 }, qol: 750,
  hoz() { return new Date(Date.now() + 5 * 36e5); }, // UTC maydonlari Quvasoy vaqtini beradi
  daq() { const d = this.hoz(); return d.getUTCHours() * 60 + d.getUTCMinutes(); },
  // quyosh: 40.30 shimoliy kenglik, 71.98 sharqiy uzunlik; [chiqish, botish] daqiqada
  quyosh(d = this.hoz()) { const n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (n - 81) / 364, e = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), dk = -.4093 * Math.cos(2 * Math.PI * (n + 10) / 365), f = 40.3 * Math.PI / 180, w = Math.acos(clamp((Math.sin(-.01454) - Math.sin(f) * Math.sin(dk)) / (Math.cos(f) * Math.cos(dk)), -1, 1)) * 720 / Math.PI, t = 720 + 4 * (75 - 71.98) - e; return [t - w, t + w]; },
  // haqiqiy vaqtga mos yorug'lik rejimi
  rejim() { const [a, b] = this.quyosh(), m = this.daq(); return m < a - 25 || m > b + 28 ? 'night' : m > b - 22 || m < a + 12 ? 'sunset' : m > b - 95 || m < a + 70 ? 'oltin' : 'day'; },
  // qo'lda tanlangan rejimda o'yin soati o'sha payt atrofida yuradi
  tanla(k) { this.qol = this.BOSH[k]; }, yur(dt, real) { if (!real) this.qol = (this.qol + dt / 60) % 1440; },
  vaqt(real) { const m = real ? this.daq() : Math.floor(this.qol), q = v => String(v).padStart(2, '0'); return q(Math.floor(m / 60)) + ':' + q(m % 60); },
  kun() { return this.KUN[this.hoz().getUTCDay()]; }, sana() { const d = this.hoz(); return d.getUTCDate() + '-' + this.OY[d.getUTCMonth()]; },
  // [matn, aniqmi]: qor qo'lda yoqilsa nolga yaqin va pastroq ko'rsatiladi
  gradus(qor) { const o = Obhavo.now, d = this.hoz(), m = this.daq(); let t = o ? o.t : Math.round(this.ORT[d.getUTCMonth()] + 5 * Math.cos((m - 900) / 720 * Math.PI)); if (qor && t > -2) return ['−2°', true]; return [(o ? '' : '≈ ') + (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + '°', !!o]; }
};
