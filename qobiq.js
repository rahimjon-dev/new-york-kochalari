// Telefonda o'yin doim yonboshlab ochiladi: tik ushlansa, oyna 90 daraja buriladi
{
  const FAYL = ['three.min', 'util', 'cars', 'zarra', 'avariya', 'asfalt', 'wet', 'osmon', 'soya', 'qor', 'hajm', 'iz', 'rang', 'fx', 'hud', 'odam', 'piyoda', 'man', 'life', 'ovoz', 'faoliyat', 'soat', 'quvasoy', 'hudud', 'yer', 'land', 'net', 'deraza', 'nusxa', 'bolak', 'bino', 'qism', 'city', 'traffic', 'olomon', 'mintaqa', 'xizmat', 'gaz', 'velo', 'game'], touch = matchMedia('(pointer:coarse)').matches;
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
    if (ichki) document.addEventListener('click', e => { if (e.target.closest('#yt,#bTaxi,#bFree,#mintl button') && !parent.document.fullscreenElement) parent.yonbosh(); }, true);
    const qosh = (n, f) => { const s = document.createElement('script'); s.src = n + '.js'; s.async = false; if (f) s.onload = s.onerror = f; document.body.appendChild(s); };
    // o'yin binolar fayli kelgach boshlanadi; kelmasa, 9 soniyadan keyin oddiy binolar bilan ochiladi
    FAYL.slice(0, -1).forEach((n, i) => qosh(n, n === 'bino' && (() => Promise.race([Promise.all([Bino.load(), Nusxa.load(), Bolak.load()]), new Promise(r => setTimeout(r, 9000))]).then(() => qosh('game')))));
  }
}
