// Telefonda o'yin doim yonboshlab ochiladi: tik ushlansa, oyna 90 daraja buriladi
{
  const FAYL = ['three.min', 'util', 'cars', 'zarra', 'avariya', 'asfalt', 'wet', 'osmon', 'soya', 'qor', 'hajm', 'iz', 'rang', 'fx', 'hud', 'odam', 'poza', 'piyoda', 'man', 'life', 'ovoz', 'faoliyat', 'soat', 'quvasoy', 'hudud', 'yer', 'land', 'belgi', 'joylar', 'net', 'deraza', 'nusxa', 'bolak', 'bino', 'qism', 'city', 'traffic', 'olomon', 'mintaqa', 'xizmat', 'gaz', 'velo', 'boshqar', 'radio', 'ish', 'pitak', 'toy', 'tyun', 'bank', 'biznes', 'harbiy', 'militsiya', 'shifokor', 'avtobus', 'samolyot', 'game'], touch = matchMedia('(pointer:coarse)').matches;
  let ichki = false; try { ichki = parent !== window && !!parent.yonbosh; } catch { }
  if (touch && !ichki) {
    document.body.className = 'qobiq'; const D = document.documentElement;
    // Android: to'liq ekran va yon holat; iPhone buni bermaydi, u yerda burilgan oyna ishlaydi
    window.yonbosh = () => { const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p) p.catch(() => { }); } catch { } }; if (document.fullscreenElement) return lock(); const f = D.requestFullscreen || D.webkitRequestFullscreen; if (!f) return; try { const p = f.call(D, { navigationUI: 'hide' }); p && p.then ? p.then(lock, () => { }) : lock(); } catch { } };
    const run = () => {
      const f = document.createElement('iframe'); f.id = 'oyna'; f.title = 'O‘yin'; f.allow = 'fullscreen; autoplay'; f.src = 'index.html';
      const size = () => { const w = innerWidth, h = innerHeight, t = h > w; f.style.width = (t ? h : w) + 'px'; f.style.height = (t ? w : h) + 'px'; f.style.transform = t ? `translateX(${w}px) rotate(90deg)` : 'none'; }; size(); addEventListener('resize', size); document.body.appendChild(f); f.onload = () => f.contentWindow.focus();
    };
    if (Nik.get()) run(); else { document.getElementById('nikb').addEventListener('click', () => { if (!Nik.why(Nik.ok(document.getElementById('niki').value))) window.yonbosh(); }); Nik.ask().then(run); }
  } else {
    if (ichki) {
      // oyna 90 daraja burilganda brauzer ro'yxatlarni o'zi sura olmaydi (barmoq yo'nalishi ham burilib ketadi), shuning uchun surish shu yerda
      const D = document.documentElement, tik = () => parent.innerHeight > parent.innerWidth, belgi = () => D.classList.toggle('buril', tik()); belgi(); parent.addEventListener('resize', belgi); addEventListener('resize', belgi);
      let S = null, X = 0, Y = 0, vx = 0, vy = 0, sur = false, t0 = 0, raf = 0, toz = 0;
      const top = e => { for (let n = e; n && n !== document.body && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n), ox = /auto|scroll/.test(c.overflowX) && n.scrollWidth > n.clientWidth + 2, oy = /auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight + 2; if (ox || oy) return [n, ox, oy]; } return null; };
      const ur = (dx, dy) => { if (S[1]) S[0].scrollLeft -= dx; if (S[2]) S[0].scrollTop -= dy; };
      document.addEventListener('touchstart', e => { cancelAnimationFrame(raf); S = null; if (!tik() || e.touches.length !== 1 || e.target.closest('#touch,#joy,#bmapc,input[type=range]')) return; S = top(e.target); X = e.touches[0].clientX; Y = e.touches[0].clientY; vx = vy = 0; sur = false; t0 = e.timeStamp; }, { passive: true, capture: true });
      document.addEventListener('touchmove', e => { if (!S || e.touches.length !== 1) return; const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = x - X, dy = y - Y; if (!sur) { if (Math.hypot(S[1] ? dx : 0, S[2] ? dy : 0) < 7) return; sur = true; } const dt = Math.max(8, e.timeStamp - t0); t0 = e.timeStamp; vx = vx * .4 + dx / dt * .6; vy = vy * .4 + dy / dt * .6; X = x; Y = y; ur(dx, dy); if (e.cancelable) e.preventDefault(); e.stopPropagation(); }, { passive: false, capture: true });
      document.addEventListener('touchend', e => { if (!S || !sur) return; toz = performance.now() + 60; if (e.cancelable) e.preventDefault(); if (e.timeStamp - t0 > 90) return; let p = performance.now(); const yur = n => { const d = Math.min(40, n - p); p = n; ur(vx * d, vy * d); const k = Math.exp(-d / 320); vx *= k; vy *= k; if (Math.hypot(vx, vy) > .02) raf = requestAnimationFrame(yur); }; raf = requestAnimationFrame(yur); }, { passive: false, capture: true });
      document.addEventListener('click', e => { if (performance.now() < toz) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
    if (ichki) document.addEventListener('click', e => { if (e.target.closest('#yt,#bTaxi,#bFree,#mintl button') && !parent.document.fullscreenElement) parent.yonbosh(); }, true);
    const qosh = (n, f) => { const s = document.createElement('script'); s.src = n + '.js'; s.async = false; if (f) s.onload = s.onerror = f; document.body.appendChild(s); };
    // o'yin binolar fayli kelgach boshlanadi; kelmasa, 9 soniyadan keyin oddiy binolar bilan ochiladi
    FAYL.slice(0, -1).forEach((n, i) => qosh(n, n === 'bino' && (() => Promise.race([Promise.all([Bino.load(), Nusxa.load(), Bolak.load()]), new Promise(r => setTimeout(r, 9000))]).then(() => qosh('game')))));
  }
}
