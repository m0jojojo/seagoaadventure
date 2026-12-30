(() => {
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, inr = n => '₹' + n.toLocaleString('en-IN');
const waOpen = t => open(`https://api.whatsapp.com/send?phone=${SGA.wa}&text=${encodeURIComponent(t)}`, '_blank', 'noopener');
// sticky header
const head = $('#head'), mark = () => document.body.classList.toggle('stuck', scrollY > (innerWidth < 1000 ? 60 : 120));
// parallax: section backgrounds 0.2, collage columns
const bgs = $$('[data-bg]'), pars = $$('[data-par]');
const move = () => { mark(); if (calm) return; const h = innerHeight;
  bgs.forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < h) e.style.setProperty('--y', (r.top * -.2).toFixed(1) + 'px'); });
  if (innerWidth > 767) pars.forEach(e => { const r = e.parentNode.getBoundingClientRect(); e.style.transform = `translateY(${((r.top - h / 2) * e.dataset.par).toFixed(1)}px)`; }); };
let tick; addEventListener('scroll', () => { if (!tick) { tick = 1; requestAnimationFrame(() => { tick = 0; move(); }); } }, { passive: true }); addEventListener('resize', move); move();
// hero video. Desktop: home page only. Phones: a small portrait cut (data-v names it), fetched only after the page has loaded.
const v = $('.h-v'); if (v && !calm) {
  const phone = innerWidth <= 767, net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '');
  const go = src => { v.addEventListener('playing', () => v.classList.add('on'), { once: true }); v.src = src; v.muted = true; const play = () => v.play().catch(() => {}); play();
    new IntersectionObserver(([e]) => e.isIntersecting ? play() : v.pause()).observe(v); };
  if (!phone) { if (document.body.classList.contains('home')) go(v.canPlayType('video/webm; codecs="vp9"') ? 'img/hero.webm' : 'img/hero.mp4'); }
  else if (!slow) { const later = () => setTimeout(() => go(v.canPlayType('video/mp4; codecs="av01.0.05M.08"') ? `img/hero-${v.dataset.v}-av1.mp4` : `img/hero-${v.dataset.v}.mp4`), 300); document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true }); }
}
// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach(e => io.observe(e));
// carousels
$$('[data-car]').forEach(c => { const t = $('.trk', c), n = t.children.length; let dots, timer;
  const step = () => n > 1 ? t.children[1].offsetLeft - t.children[0].offsetLeft : t.clientWidth, last = () => Math.max(0, Math.round((t.scrollWidth - t.clientWidth) / step())), at = () => Math.min(last(), Math.round(t.scrollLeft / step()));
  const go = i => t.scrollTo({ left: (i > last() ? 0 : i < 0 ? last() : i) * step(), behavior: calm ? 'auto' : 'smooth' });
  $('.ar-p', c)?.addEventListener('click', () => go(at() - 1)); $('.ar-n', c)?.addEventListener('click', () => go(at() + 1));
  const draw = () => { if (!dots) return; const k = last() + 1; if (dots.children.length !== k) dots.replaceChildren(...Array.from({ length: k }, (_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Go to slide ' + (i + 1)); b.onclick = () => go(i); return b; })); [...dots.children].forEach((b, i) => b.classList.toggle('on', i === at())); };
  if ('dots' in c.dataset) { dots = document.createElement('div'); dots.className = 'dots ' + (c.dataset.dots || ''); c.append(dots); }
  t.addEventListener('scroll', draw, { passive: true });
  let done; t.addEventListener('scroll', () => { clearTimeout(done); done = setTimeout(() => { const b = t.getBoundingClientRect(); $$('.mo[open]', t).forEach(m => { const r = m.getBoundingClientRect(); if (r.right <= b.left || r.left >= b.right) m.open = false; }); }, 180); }, { passive: true }); addEventListener('resize', draw); draw();
  if (c.dataset.auto && !calm) { let vis = 0, hold = 0; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(c); ['pointerenter', 'focusin', 'touchstart'].forEach(x => c.addEventListener(x, () => hold = 1, { passive: true })); ['pointerleave', 'focusout'].forEach(x => c.addEventListener(x, () => hold = 0)); c.addEventListener('touchend', () => setTimeout(() => hold = 0, 6000), { passive: true }); timer = setInterval(() => { if (vis && !hold && !document.hidden && !$('.mo[open]', c)) go(at() + 1); }, +c.dataset.auto); } });
// mobile menu
const mm = $('#mm'), bg = $('#burger'), menu = on => { mm.hidden = false; requestAnimationFrame(() => mm.classList.toggle('on', on)); bg.setAttribute('aria-expanded', on); document.body.classList.toggle('lock', on); if (on) $('.mm-x').focus(); else { bg.focus(); setTimeout(() => { if (!mm.classList.contains('on')) mm.hidden = true; }, 320); } };
bg.onclick = () => menu(true); $('.mm-x').onclick = $('.mm-bg').onclick = () => menu(false); $$('.mm-p a').forEach(a => a.addEventListener('click', () => menu(false)));
// lightbox and video
const box = html => { const o = document.createElement('div'); o.className = 'lb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.innerHTML = html + '<button aria-label="Close">×</button>'; const from = document.activeElement, x = () => { o.remove(); removeEventListener('keydown', k); from?.focus(); }, k = e => e.key === 'Escape' && x(); o.onclick = e => { if (e.target === o || e.target.matches('button')) x(); }; addEventListener('keydown', k); document.body.append(o); $('button', o).focus(); };
$$('[data-lb]').forEach(b => b.onclick = () => box(`<img src="${b.dataset.lb}" alt="${$('img', b).alt}">`));
$$('[data-yt]').forEach(b => b.onclick = () => box(`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1" title="Video" allow="autoplay;encrypted-media" allowfullscreen></iframe>`));
// forms open WhatsApp with the details
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); $$('input[type=date]').forEach(i => i.min = today);
$$('[data-guests]').forEach(i => i.oninput = () => $('.est b', i.form).textContent = inr(Math.max(1, +i.value || 1) * +i.dataset.guests));
$$('[data-form]').forEach(f => f.onsubmit = e => { e.preventDefault(); waOpen([f.dataset.intro || 'Hello Sea Goa Adventure,', ...[...new FormData(f)].filter(x => x[1]).map(([k, x]) => `${k}: ${x}`)].join('\n')); });
})();
