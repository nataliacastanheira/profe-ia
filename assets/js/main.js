document.documentElement.classList.add('js');
(() => {
  const top = document.querySelector('.top'), bar = document.querySelector('.progress'), up = document.querySelector('.totop');
  const onScroll = () => {
    const h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    bar.style.setProperty('--p', max > 0 ? h.scrollTop / max : 0);
    top.classList.toggle('scrolled', h.scrollTop > 10);
    up.classList.toggle('show', h.scrollTop > 900);
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  // esconde o botão de topo enquanto se joga
  const play = document.getElementById('practica');
  if (play) new IntersectionObserver(([e]) => up.classList.toggle('away', e.isIntersecting), {rootMargin: '-20% 0px -20% 0px'}).observe(play);

  // menu fecha ao clicar
  document.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => { document.getElementById('menu').checked = false; }));

  // seção ativa no menu
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { links.forEach(l => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); }
  }), {rootMargin: '-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach(s => so.observe(s));

  // revelar ao rolar
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

  // contadores
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const el = e.target, n = +el.dataset.count, plus = el.hasAttribute('data-plus') ? '+' : '';
    if (reduce) return;
    const t0 = performance.now(), dur = 1200;
    const step = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(n * (1 - Math.pow(1 - k, 3))); el.textContent = v + (k === 1 ? plus : ''); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), {threshold: .6});
  document.querySelectorAll('[data-count]').forEach(el => co.observe(el));

  // copiar prompts
  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', () => {
    const t = b.closest('.prompt').querySelector('pre').innerText;
    const ok = () => { b.textContent = 'Copiado!'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copiar'; b.classList.remove('done'); }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, () => {});
    else { const r = document.createRange(); r.selectNodeContents(b.closest('.prompt').querySelector('pre')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); ok(); }
  }));

  // acessibilidade
  const A = (() => { try { return JSON.parse(localStorage.getItem('profeia.a11y') || '{}'); } catch (e) { return {}; } })();
  const H = document.documentElement, ab = document.querySelector('.a11y-btn'), ap = document.getElementById('a11y');
  const applyA = () => { H.classList.remove('fs-1', 'fs1', 'fs2', 'fs3'); if (A.fs) H.classList.add('fs' + A.fs); ['hc', 'rm', 'sp', 'ul'].forEach(k => H.classList.toggle(k, !!A[k])); try { localStorage.setItem('profeia.a11y', JSON.stringify(A)); } catch (e) {} };
  if (ab && ap) {
    ab.onclick = () => { const o = ap.hidden; ap.hidden = !o; ab.setAttribute('aria-expanded', o); };
    ap.querySelectorAll('[data-a]').forEach(el => {
      const k = el.dataset.a;
      if (el.type === 'checkbox') { el.checked = !!A[k]; el.onchange = () => { A[k] = el.checked; applyA(); }; }
      else el.onclick = () => { const v = A.fs || 0; A.fs = k === 'fs0' ? 0 : Math.max(-1, Math.min(3, v + (k === 'fs+' ? 1 : -1))); applyA(); };
    });
    document.addEventListener('click', e => { if (!ap.hidden && !ap.contains(e.target) && e.target !== ab && !ab.contains(e.target)) { ap.hidden = true; ab.setAttribute('aria-expanded', false); } });
  }
  // copiar referência e data de hoje
  document.querySelectorAll('.today').forEach(el => el.textContent = new Date().toLocaleDateString('pt-BR', {day: 'numeric', month: 'short', year: 'numeric'}).replace(/ de /g, ' ').replace('.', '.'));
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { const t = document.querySelector(b.dataset.copy).innerText.replace(/^ABNT \(NBR 6023\):\s*/, ''); navigator.clipboard?.writeText(t); b.textContent = '✅ Copiado'; setTimeout(() => b.textContent = '📋 Copiar referência', 1600); });

  // abas dos jogos
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const pick = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]); } });
  });
})();
