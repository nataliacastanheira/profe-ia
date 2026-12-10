/* PROFE.IA · Laberinto, Burbujas, Crucigrama e Expresiones (CC BY-NC-SA 4.0)
   Jogos originais do PROFE.IA. Textos e palavras escritos para o projeto. */
(() => {
  const {shuffle, esc, store, burst} = window.PI;
  const P = window.PALABRAS;
  const DLE = w => `https://dle.rae.es/${encodeURIComponent(w)}`;
  const OK = [1, 5, 10].flatMap(l => P.ok[l].map(w => ({w, ok: true, lvl: l})));
  const BAD = [...P.portunhol.map(([w, c]) => ({w, ok: false, kind: 'portunhol', fix: c})), ...P.falsos.map(([w, c]) => ({w, ok: false, kind: 'falso amigo', fix: c}))];
  const pickOk = wave => { // ondas iniciais: mais palavras fáceis
    const r = Math.random(), lvl = wave <= 1 ? (r < .7 ? 1 : 5) : wave === 2 ? (r < .35 ? 1 : r < .85 ? 5 : 10) : (r < .2 ? 1 : r < .6 ? 5 : 10);
    const pool = OK.filter(o => o.lvl === lvl); return pool[Math.random() * pool.length | 0];
  };
  const pickBad = () => BAD[Math.random() * BAD.length | 0];
  const badMsg = b => `<b>${esc(b.w)}</b> é ${b.kind === 'portunhol' ? 'portunhol' : 'falso amigo'}: ${b.kind === 'portunhol' ? `em espanhol se diz <b lang="es">${esc(b.fix)}</b>` : `significa ${esc(b.fix)}`}.`;
  const summary = (eaten, errs) => `
    ${eaten.length ? `<h4 class="sum-h">Palavras certas (toque para ver no dicionário da RAE)</h4><div class="chipset" lang="es">${[...new Map(eaten.map(o => [o.w, o])).values()].map(o => `<a href="${DLE(o.w)}" target="_blank" rel="noopener" class="wchip l${o.lvl}">${esc(o.w)} <small>+${o.lvl}</small></a>`).join('')}</div>` : ''}
    ${errs.length ? `<h4 class="sum-h">Para não cair de novo</h4><ul class="errs">${[...new Map(errs.map(o => [o.w, o])).values()].map(b => `<li>${badMsg(b)}</li>`).join('')}</ul>` : ''}`;

  /* =========================================================
     1. LABERINTO DE LAS EMOCIONES (labirinto: coma só as palavras certas)
     ========================================================= */
  const lab = document.getElementById('laberinto');
  if (lab) {
    const MAP = [
      '#############',
      '#.....#.....#',
      '#.###.#.###.#',
      '#...........#',
      '#.#.##.##.#.#',
      '#.#.......#.#',
      '#.###.#.###.#',
      '#.....#.....#',
      '#.##.###.##.#',
      '#...........#',
      '#############'];
    const R = MAP.length, C = MAP[0].length, T = 44, W = C * T, H = R * T;
    const wall = (x, y) => y < 0 || y >= R || x < 0 || x >= C || MAP[y][x] === '#';
    const DIRS = {L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1]};
    const OPP = {L: 'R', R: 'L', U: 'D', D: 'U'};
    const open = [];
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (!wall(x, y)) open.push([x, y]);
    lab.innerHTML = `
      <div class="g-top"><h3 class="g-title">Laberinto de las emociones<small>Come solo las palabras correctas en español. ¡Cuidado con el portuñol, los falsos amigos y los borrones!</small></h3></div>
      <div class="hud"><span>Puntos: <b class="sc">0</b></span><span>Vidas: <b class="lv">❤️❤️❤️</b></span><span>Ola: <b class="wv">1</b></span><span class="lgd"><i class="l1"></i>fácil 1 <i class="l5"></i>media 5 <i class="l10"></i>difícil 10</span></div>
      <div class="stage"><canvas width="${W}" height="${H}" aria-label="Laberinto. Use as setas do teclado ou deslize o dedo."></canvas>
        <div class="overlay"><div><div class="big">🫧</div><h3>¿Listo?</h3><p>Usa las flechas del teclado (o desliza el dedo) para moverte. Come las palabras de emociones bien escritas en español. Si comes portuñol o falsos amigos, pierdes una vida.</p><button type="button" class="btn" style="--c:var(--plum)" data-go>Empezar</button></div></div></div>
      <div class="pad" aria-label="Controles"><button type="button" data-d="U" aria-label="Arriba">▲</button><button type="button" data-d="L" aria-label="Izquierda">◀</button><button type="button" data-d="D" aria-label="Abajo">▼</button><button type="button" data-d="R" aria-label="Derecha">▶</button></div>
      <div class="learn lab-msg" aria-live="polite">💡 Cada palabra correcta vale 1, 5 o 10 puntos según la dificultad.</div>`;
    const cv = lab.querySelector('canvas'), ctx = cv.getContext('2d'), ov = lab.querySelector('.overlay'), msg = lab.querySelector('.lab-msg');
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    let S = null, raf = 0, last = 0;
    const ent = (x, y, sp) => ({x, y, dir: null, next: null, sp});
    const reset = () => {
      S.pl = ent(6, 5, 4.6); S.inv = 1.2;
      S.en = [ent(1, 1, 2.6 + S.wave * .25), ent(11, 9, 2.4 + S.wave * .25)];
      if (S.wave >= 3) S.en.push(ent(11, 1, 2.3 + S.wave * .2));
      S.en.forEach(e => e.dir = 'R');
    };
    const spawn = () => {
      const nOk = 5, nBad = 4, used = new Set(), toks = [];
      const free = shuffle(open).filter(([x, y]) => Math.abs(x - 6) + Math.abs(y - 5) > 2);
      for (const [x, y] of free) {
        if (toks.length >= nOk + nBad) break;
        if (toks.some(t => Math.abs(t.x - x) + Math.abs(t.y - y) < 3)) continue;
        let o; do { o = toks.filter(t => t.ok).length < nOk ? pickOk(S.wave) : pickBad(); } while (used.has(o.w));
        used.add(o.w); toks.push({...o, x, y});
      }
      S.toks = toks;
    };
    const lives = () => lab.querySelector('.lv').textContent = '❤️'.repeat(S.lives) + '🤍'.repeat(Math.max(0, 3 - S.lives));
    const start = () => {
      S = {score: 0, lives: 3, wave: 1, eaten: [], errs: [], fx: [], t: 0};
      reset(); spawn(); lives(); lab.querySelector('.sc').textContent = 0; lab.querySelector('.wv').textContent = 1;
      ov.hidden = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); cv.focus?.();
    };
    const canGo = (e, d) => d && !wall(Math.round(e.x) + DIRS[d][0], Math.round(e.y) + DIRS[d][1]);
    const move = (e, dt, choose) => {
      let step = e.sp * dt;
      while (step > 0) {
        const cx = Math.round(e.x), cy = Math.round(e.y), atC = Math.abs(e.x - cx) < 1e-3 && Math.abs(e.y - cy) < 1e-3;
        if (atC) {
          e.x = cx; e.y = cy;
          choose(e);
          if (!canGo(e, e.dir)) return;
        }
        const [dx, dy] = DIRS[e.dir];
        // distância até o próximo centro na direção atual
        const tx = atC ? cx + dx : (dx > 0 ? Math.ceil(e.x) : dx < 0 ? Math.floor(e.x) : e.x), ty = atC ? cy + dy : (dy > 0 ? Math.ceil(e.y) : dy < 0 ? Math.floor(e.y) : e.y);
        const dist = Math.abs(tx - e.x) + Math.abs(ty - e.y);
        if (step >= dist) { e.x = tx; e.y = ty; step -= dist; } else { e.x += dx * step; e.y += dy * step; step = 0; }
      }
    };
    const choosePl = e => { if (e.next && canGo(e, e.next)) e.dir = e.next; };
    const chooseEn = e => {
      const opts = Object.keys(DIRS).filter(d => canGo(e, d) && d !== OPP[e.dir]);
      const all = opts.length ? opts : Object.keys(DIRS).filter(d => canGo(e, d));
      if (Math.random() < .55) {
        all.sort((a, b) => (Math.abs(e.x + DIRS[a][0] - S.pl.x) + Math.abs(e.y + DIRS[a][1] - S.pl.y)) - (Math.abs(e.x + DIRS[b][0] - S.pl.x) + Math.abs(e.y + DIRS[b][1] - S.pl.y)));
        e.dir = all[0];
      } else e.dir = all[Math.random() * all.length | 0];
    };
    const fx = (x, y, txt, col) => S.fx.push({x, y, txt, col, t: 0});
    const hurt = () => { S.lives--; lives(); S.shake = .35; if (S.lives <= 0) return over(); reset(); };
    const over = () => {
      cancelAnimationFrame(raf); S.dead = true; draw();
      const best = store.get('lab') || 0, rec = S.score > best; if (rec) store.set('lab', S.score);
      ov.innerHTML = `<div class="sum"><div class="big">${S.score >= 60 ? '🏆' : S.score >= 20 ? '🎉' : '🌱'}</div><h3>${S.score} puntos</h3><p>${rec && S.score ? '¡Nuevo récord! ' : ''}Llegaste a la ola ${S.wave}. Récord: ${Math.max(best, S.score)}.</p>${summary(S.eaten, S.errs)}<button type="button" class="btn" style="--c:var(--plum)" data-go>Jugar otra vez</button></div>`;
      ov.hidden = false; ov.querySelector('[data-go]').onclick = start;
      if (rec && S.score >= 20) burst(lab.closest('.panel'));
    };
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; S.t += dt;
      if (!S.paused) {
        move(S.pl, dt, choosePl); S.inv = Math.max(0, S.inv - dt); S.shake = Math.max(0, (S.shake || 0) - dt);
        S.en.forEach(e => move(e, dt, chooseEn));
        for (const t of S.toks) if (!t.gone && Math.abs(t.x - S.pl.x) + Math.abs(t.y - S.pl.y) < .45) {
          t.gone = true;
          if (t.ok) { S.score += t.lvl; S.eaten.push(t); fx(t.x, t.y, '+' + t.lvl, '#3BA776'); msg.innerHTML = `✅ <b lang="es"><a href="${DLE(t.w)}" target="_blank" rel="noopener">${esc(t.w)}</a></b> · +${t.lvl} ${t.lvl === 10 ? '¡palabra difícil!' : ''}`; }
          else { S.errs.push(t); fx(t.x, t.y, '✗', '#C8462C'); msg.innerHTML = '❌ ' + badMsg(t); hurt(); if (S.dead) return; }
          lab.querySelector('.sc').textContent = S.score;
        }
        if (!S.toks.some(t => t.ok && !t.gone)) { S.wave++; lab.querySelector('.wv').textContent = S.wave; S.score += 5; fx(6, 5, `¡Ola ${S.wave}! +5`, '#F2B84B'); lab.querySelector('.sc').textContent = S.score; spawn(); const k = S.lives; reset(); S.lives = k; }
        if (!S.inv) for (const e of S.en) if (Math.abs(e.x - S.pl.x) + Math.abs(e.y - S.pl.y) < .7) { msg.innerHTML = '💥 ¡Un borrón te atrapó!'; hurt(); if (S.dead) return; break; }
        S.fx = S.fx.filter(f => (f.t += dt) < 1);
      }
      draw(); raf = requestAnimationFrame(loop);
    };
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
    const draw = () => {
      ctx.save(); ctx.clearRect(0, 0, W, H);
      if (S && S.shake) ctx.translate((Math.random() - .5) * 8, (Math.random() - .5) * 8);
      ctx.fillStyle = '#1B1714'; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (MAP[y][x] === '#') {
        ctx.fillStyle = '#1F6B7A'; rr(x * T + 3, y * T + 3, T - 6, T - 6, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(108,195,207,.5)'; ctx.lineWidth = 2; ctx.stroke();
      }
      if (!S) { ctx.restore(); return; }
      const sc = (cv.clientWidth || W) / W, fs = Math.max(13, Math.min(22, 11.5 / sc)), ph = fs + 9;
      ctx.font = `700 ${fs}px "Source Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const t of S.toks) if (!t.gone) {
        const cx = t.x * T + T / 2, cy = t.y * T + T / 2, w = ctx.measureText(t.w).width + 14;
        ctx.fillStyle = '#FBF6EE'; rr(cx - w / 2, cy - ph / 2, w, ph, ph / 2); ctx.fill();
        ctx.fillStyle = '#1B1714'; ctx.fillText(t.w, cx, cy + 1);
      }
      // borrones (perseguidores)
      for (const [i, e] of S.en.entries()) {
        const cx = e.x * T + T / 2, cy = e.y * T + T / 2, wob = Math.sin(S.t * 6 + i) * 1.5;
        ctx.fillStyle = ['#5B6170', '#6E5A78', '#4F6A6E'][i % 3]; ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + .01; a += Math.PI / 8) { const r = 15 + Math.sin(a * 3 + S.t * 5 + i) * 2.2 + wob; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 5, cy - 3, 4, 0, 7); ctx.arc(cx + 5, cy - 3, 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx - 5 + (S.pl.x - e.x > 0 ? 1.5 : -1.5), cy - 3, 2, 0, 7); ctx.arc(cx + 5 + (S.pl.x - e.x > 0 ? 1.5 : -1.5), cy - 3, 2, 0, 7); ctx.fill();
      }
      // personagem: um balão de fala com rosto
      const p = S.pl, px = p.x * T + T / 2, py = p.y * T + T / 2;
      if (!(S.inv && Math.floor(S.t * 10) % 2)) {
        ctx.fillStyle = '#D94F7A'; ctx.beginPath(); ctx.ellipse(px, py - 1, 16, 14, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(px - 8, py + 9); ctx.lineTo(px - 13, py + 18); ctx.lineTo(px - 1, py + 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - 6, py - 5, 4, 0, 7); ctx.arc(px + 6, py - 5, 4, 0, 7); ctx.fill();
        const [lx, ly] = p.dir ? DIRS[p.dir] : [0, 0];
        ctx.fillStyle = '#1B1714'; ctx.beginPath(); ctx.arc(px - 6 + lx * 1.5, py - 5 + ly * 1.5, 2, 0, 7); ctx.arc(px + 6 + lx * 1.5, py - 5 + ly * 1.5, 2, 0, 7); ctx.fill();
        const m = 2 + Math.abs(Math.sin(S.t * 14)) * 4; ctx.beginPath(); ctx.ellipse(px, py + 4, 5, m / 1.4, 0, 0, 7); ctx.fill();
      }
      for (const f of S.fx) { ctx.globalAlpha = 1 - f.t; ctx.fillStyle = f.col; ctx.font = '900 20px Fraunces, serif'; ctx.fillText(f.txt, f.x * T + T / 2, f.y * T + T / 2 - 20 - f.t * 30); }
      ctx.globalAlpha = 1; ctx.restore();
    };
    const steer = d => { if (S && !S.dead) S.pl.next = d; if (S && !S.pl.dir && canGo(S.pl, d)) S.pl.dir = d; };
    lab.querySelectorAll('[data-go]').forEach(b => b.onclick = start);
    lab.querySelectorAll('.pad button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); steer(b.dataset.d); }));
    const KEYS = {ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D'};
    document.addEventListener('keydown', e => {
      if (!S || S.dead || lab.closest('.panel').hidden || !ov.hidden) return;
      const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      if (KEYS[e.key]) { e.preventDefault(); steer(KEYS[e.key]); }
    });
    let sx = 0, sy = 0;
    cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
    cv.addEventListener('touchmove', e => { if (S && !S.dead) e.preventDefault(); }, {passive: false});
    cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
    // pausa quando o painel some
    new MutationObserver(() => { if (S) { S.paused = lab.closest('.panel').hidden; last = performance.now(); } }).observe(lab.closest('.panel'), {attributes: true, attributeFilter: ['hidden']});
    document.fonts?.ready.then(draw); draw();
  }

  /* =========================================================
     2. BURBUJAS (estoure só as bolhas com palavras certas)
     ========================================================= */
  const bub = document.getElementById('burbujas');
  if (bub) {
    bub.innerHTML = `
      <div class="g-top"><h3 class="g-title">Burbujas de palabras<small>Revienta solo las burbujas con palabras de emociones correctas en español. 60 segundos.</small></h3></div>
      <div class="hud"><span>Puntos: <b class="sc">0</b></span><span>Vidas: <b class="lv">❤️❤️❤️</b></span><span>Tiempo: <b class="tm">60</b>s</span><span class="lgd"><i class="l1"></i>1 <i class="l5"></i>5 <i class="l10"></i>10 puntos</span></div>
      <div class="bub-area" lang="es"><div class="overlay"><div><div class="big">🫧</div><h3>¿Preparado?</h3><p>Las burbujas suben con palabras. Algunas están bien escritas; otras son portuñol o falsos amigos. Revienta solo las correctas: fáciles valen 1, medias 5 y difíciles 10.</p><button type="button" class="btn" style="--c:var(--plum)" data-go>Empezar</button></div></div></div>
      <div class="learn bub-msg" aria-live="polite">💡 Si revientas una burbuja equivocada, pierdes una vida y aprendes la forma correcta.</div>`;
    const area = bub.querySelector('.bub-area'), ov = bub.querySelector('.overlay'), msg = bub.querySelector('.bub-msg');
    let G = null, raf = 0;
    const lives = () => bub.querySelector('.lv').textContent = '❤️'.repeat(G.lives) + '🤍'.repeat(Math.max(0, 3 - G.lives));
    const start = () => {
      area.querySelectorAll('.bubble-w,.float').forEach(n => n.remove());
      G = {score: 0, lives: 3, left: 60, list: [], eaten: [], errs: [], next: 0, last: performance.now(), used: new Set()};
      lives(); bub.querySelector('.sc').textContent = 0; ov.hidden = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    };
    const add = () => {
      const el = area.clientWidth, elapsed = 60 - G.left, wave = elapsed < 20 ? 1 : elapsed < 40 ? 2 : 3;
      let o, tries = 0; do { o = Math.random() < .58 ? pickOk(wave) : pickBad(); } while (G.used.has(o.w) && tries++ < 20);
      G.used.add(o.w); if (G.used.size > 60) G.used.clear();
      const size = Math.max(84, Math.min(150, o.w.length * 10.5 + 34));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bubble-w'; b.textContent = o.w;
      b.style.width = b.style.height = size + 'px'; b.style.setProperty('--h', (Math.random() * 360 | 0));
      const x = Math.random() * Math.max(10, el - size);
      const it = {o, b, x, y: area.clientHeight + 10, vy: 38 + Math.random() * 30 + wave * 10, ph: Math.random() * 6, size};
      b.addEventListener('pointerdown', e => { e.preventDefault(); pop(it); }); b.onclick = () => pop(it); area.appendChild(b); G.list.push(it);
    };
    const float = (it, txt, col) => { const f = document.createElement('span'); f.className = 'float'; f.textContent = txt; f.style.cssText = `left:${it.x + it.size / 2}px;top:${it.y + it.size / 2}px;color:${col}`; area.appendChild(f); setTimeout(() => f.remove(), 1000); };
    const pop = it => {
      if (it.dead || !G || G.over) return; it.dead = true; it.b.classList.add('pop', it.o.ok ? 'good' : 'bad');
      setTimeout(() => it.b.remove(), 350);
      if (it.o.ok) { G.score += it.o.lvl; G.eaten.push(it.o); float(it, '+' + it.o.lvl, '#3BA776'); msg.innerHTML = `✅ <b lang="es"><a href="${DLE(it.o.w)}" target="_blank" rel="noopener">${esc(it.o.w)}</a></b> · +${it.o.lvl}`; }
      else { G.lives--; G.errs.push(it.o); lives(); float(it, '✗', '#C8462C'); msg.innerHTML = '❌ ' + badMsg(it.o); area.classList.add('hit'); setTimeout(() => area.classList.remove('hit'), 400); if (G.lives <= 0) end(); }
      bub.querySelector('.sc').textContent = G.score;
    };
    const end = () => {
      G.over = true; cancelAnimationFrame(raf);
      const best = store.get('bub') || 0, rec = G.score > best; if (rec) store.set('bub', G.score);
      ov.innerHTML = `<div class="sum"><div class="big">${G.score >= 80 ? '🏆' : G.score >= 25 ? '🎉' : '🌱'}</div><h3>${G.score} puntos</h3><p>${rec && G.score ? '¡Nuevo récord! ' : ''}Récord: ${Math.max(best, G.score)}.</p>${summary(G.eaten, G.errs)}<button type="button" class="btn" style="--c:var(--plum)" data-go>Jugar otra vez</button></div>`;
      ov.hidden = false; ov.querySelector('[data-go]').onclick = start;
      if (rec && G.score >= 25) burst(bub.closest('.panel'));
    };
    const loop = now => {
      const dt = Math.min(.05, (now - G.last) / 1000); G.last = now;
      if (!bub.closest('.panel').hidden) {
        G.left -= dt; bub.querySelector('.tm').textContent = Math.max(0, Math.ceil(G.left));
        if (G.left <= 0) return end();
        G.next -= dt; if (G.next <= 0) { add(); G.next = Math.max(.55, 1.15 - (60 - G.left) / 90); }
        for (const it of G.list) { if (it.dead) continue; it.y -= it.vy * dt; it.ph += dt * 2; it.b.style.transform = `translate(${it.x + Math.sin(it.ph) * 10}px, ${it.y}px)`; if (it.y < -it.size - 10) { it.dead = true; it.b.remove(); } }
        G.list = G.list.filter(it => !it.dead);
      }
      raf = requestAnimationFrame(loop);
    };
    bub.querySelector('[data-go]').onclick = start;
  }

  /* =========================================================
     3. CRUCIGRAMA (palavras cruzadas geradas a cada partida)
     ========================================================= */
  const CROSS = [
    ['ALEGRIA', 'alegría', 'Sentimiento de felicidad: «¡Qué ___ verte!»'], ['TRISTEZA', 'tristeza', 'Lo contrario de la alegría.'],
    ['MIEDO', 'miedo', 'Lo que sientes en una película de terror.'], ['VERGUENZA', 'vergüenza', 'Lo que sientes si te caes delante de toda la clase.'],
    ['NOSTALGIA', 'nostalgia', 'Tristeza por algo del pasado que echas de menos.'], ['ORGULLO', 'orgullo', 'Lo que sienten tus padres cuando ganas un premio.'],
    ['ALIVIO', 'alivio', '«¡Uf, qué ___!»: lo que sientes cuando un problema termina.'], ['CELOS', 'celos', 'Miedo a perder el amor de alguien por otra persona.'],
    ['ENVIDIA', 'envidia', 'Querer lo que tiene otra persona.'], ['TERNURA', 'ternura', 'Lo que sientes al ver un gatito recién nacido.'],
    ['SORPRESA', 'sorpresa', 'Lo que sientes ante algo inesperado.'], ['CALMA', 'calma', 'Tranquilidad, paz.'],
    ['RABIA', 'rabia', 'Enfado muy fuerte: «¡Qué ___!»'], ['CARIÑO', 'cariño', 'Afecto suave por alguien. Se escribe con ñ.'],
    ['SOLEDAD', 'soledad', 'Sentimiento de estar solo.'], ['ILUSION', 'ilusión', 'Alegría por algo bueno que va a pasar.'],
    ['ESPERANZA', 'esperanza', 'Creer que algo bueno va a pasar.'], ['ANSIEDAD', 'ansiedad', 'Nervios y preocupación muy intensos.'],
    ['ASCO', 'asco', 'Lo que sientes ante algo muy sucio.'], ['SUSTO', 'susto', 'Miedo repentino: «¡Ay, qué ___!»'],
    ['AÑORANZA', 'añoranza', 'Sinónimo de nostalgia. Se escribe con ñ.'], ['AMOR', 'amor', 'Sentimiento del corazón.'],
    ['ODIO', 'odio', 'Lo contrario del amor.'], ['ENOJO', 'enojo', 'En América, sinónimo de enfado.'],
    ['AGOBIO', 'agobio', 'Sensación de tener demasiadas cosas que hacer.'], ['CULPA', 'culpa', 'Lo que sientes cuando sabes que hiciste algo mal.'],
    ['EUFORIA', 'euforia', 'Alegría muy intensa.'], ['ALEGRE', 'alegre', 'Adjetivo: que siente alegría.'],
    ['TIMIDEZ', 'timidez', 'Dificultad para hablar con personas que no conoces.'], ['ASOMBRO', 'asombro', 'Sorpresa muy grande, admiración.'],
    ['ABURRIDO', 'aburrido', 'Cómo estás cuando no hay nada que hacer.'], ['NERVIOSO', 'nervioso', 'Cómo te sientes antes de un examen importante.'],
  ];
  const cw = document.getElementById('crucigrama');
  if (cw) {
    const gen = () => {
      let best = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        const N = 25, g = Array.from({length: N}, () => Array(N).fill(null)), placed = [];
        const words = shuffle(CROSS).slice(0, 14).sort((a, b) => b[0].length - a[0].length);
        const fits = (w, r, c, dr, dc) => {
          let cross = 0;
          if (r < 0 || c < 0 || r + dr * (w.length - 1) >= N || c + dc * (w.length - 1) >= N) return -1;
          const br = r - dr, bc = c - dc, ar = r + dr * w.length, ac = c + dc * w.length;
          if (br >= 0 && bc >= 0 && g[br][bc]) return -1;
          if (ar < N && ac < N && g[ar][ac]) return -1;
          for (let i = 0; i < w.length; i++) {
            const rr = r + dr * i, cc = c + dc * i, ch = g[rr][cc];
            if (ch) { if (ch !== w[i]) return -1; cross++; continue; }
            const n1 = dr ? [rr, cc - 1] : [rr - 1, cc], n2 = dr ? [rr, cc + 1] : [rr + 1, cc];
            if ((n1[0] >= 0 && n1[1] >= 0 && g[n1[0]][n1[1]]) || (n2[0] < N && n2[1] < N && g[n2[0]][n2[1]])) return -1;
          }
          return cross;
        };
        const put = (e, r, c, dr, dc) => { for (let i = 0; i < e[0].length; i++) g[r + dr * i][c + dc * i] = e[0][i]; placed.push({e, r, c, dr, dc}); };
        put(words[0], 12, 12 - (words[0][0].length >> 1), 0, 1);
        for (const e of words.slice(1)) {
          if (placed.length >= 9) break;
          const w = e[0], opts = [];
          for (const p of placed) for (let i = 0; i < p.e[0].length; i++) for (let j = 0; j < w.length; j++) if (p.e[0][i] === w[j]) {
            const dr = p.dr ? 0 : 1, dc = p.dr ? 1 : 0, r = p.r + p.dr * i - dr * j, c = p.c + p.dc * i - dc * j;
            const k = fits(w, r, c, dr, dc); if (k > 0) opts.push({r, c, dr, dc, k});
          }
          if (opts.length) { const m = Math.max(...opts.map(o => o.k)); const o = shuffle(opts.filter(o => o.k === m))[0]; put(e, o.r, o.c, o.dr, o.dc); }
        }
        let r0 = N, r1 = 0, c0 = N, c1 = 0;
        placed.forEach(p => { r0 = Math.min(r0, p.r); c0 = Math.min(c0, p.c); r1 = Math.max(r1, p.r + p.dr * (p.e[0].length - 1)); c1 = Math.max(c1, p.c + p.dc * (p.e[0].length - 1)); });
        const area = (r1 - r0 + 1) * (c1 - c0 + 1), score = placed.length * 100 - area / 4 - Math.max(0, c1 - c0 - 13) * 40;
        if (!best || score > best.score) best = {placed: placed.map(p => ({...p, r: p.r - r0, c: p.c - c0})), rows: r1 - r0 + 1, cols: c1 - c0 + 1, score};
      }
      return best;
    };
    let X = null, dir = 'h', cur = null;
    const build = () => {
      X = gen(); const {rows, cols, placed} = X;
      const cell = {}; let n = 0;
      const starts = {}; placed.forEach(p => { (starts[p.r + ',' + p.c] ||= []).push(p); });
      const order = Object.keys(starts).map(k => k.split(',').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      order.forEach(([r, c]) => { n++; starts[r + ',' + c].forEach(p => p.num = n); cell[r + ',' + c] = {num: n}; });
      placed.forEach(p => { for (let i = 0; i < p.e[0].length; i++) { const k = (p.r + p.dr * i) + ',' + (p.c + p.dc * i); (cell[k] ||= {}).ch = p.e[0][i]; (cell[k].words ||= []).push(p); } });
      X.cell = cell;
      const H = placed.filter(p => p.dc).sort((a, b) => a.num - b.num), V = placed.filter(p => p.dr).sort((a, b) => a.num - b.num);
      cw.innerHTML = `
        <div class="g-top"><h3 class="g-title">Crucigrama de las emociones<small>Un crucigrama nuevo en cada partida. Toca una casilla y escribe; toca otra vez para cambiar de dirección.</small></h3>
          <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" style="--c:var(--plum);padding:6px 14px" data-new>↻ Nuevo</button></div></div>
        <div class="cw-wrap"><div class="cw-grid" style="--cols:${cols};--rows:${rows}" lang="es">${Array.from({length: rows * cols}, (_, i) => { const r = i / cols | 0, c = i % cols, k = r + ',' + c, d = cell[k]; return d && d.ch ? `<label class="cw-cell" data-k="${k}">${d.num ? `<i>${d.num}</i>` : ''}<input autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Casilla ${r + 1}-${c + 1}"></label>` : '<span class="cw-x"></span>'; }).join('')}</div>
          <div class="cw-clues" lang="es"><div class="cw-now" aria-live="polite">Toca una casilla para empezar.</div><h4>Horizontales →</h4><ol>${H.map(p => `<li data-w="${p.num}h" value="${p.num}"><b>${p.num}.</b> ${esc(p.e[2])} <small>(${p.e[0].length})</small></li>`).join('')}</ol><h4>Verticales ↓</h4><ol>${V.map(p => `<li data-w="${p.num}v" value="${p.num}"><b>${p.num}.</b> ${esc(p.e[2])} <small>(${p.e[0].length})</small></li>`).join('')}</ol></div></div>
        <div class="row cw-btns"><button type="button" class="btn" style="--c:var(--plum)" data-check>Comprobar</button><button type="button" class="btn ghost" style="--c:var(--plum)" data-hint>💡 Pista</button><button type="button" class="btn ghost" style="--c:var(--plum)" data-n>Ñ</button><button type="button" class="btn ghost" style="--c:var(--ink)" data-show>Ver solución</button></div>
        <div class="learn cw-msg" aria-live="polite">💡 Las palabras se escriben sin tildes en el crucigrama (ALEGRIA = alegría), pero la Ñ cuenta.</div>`;
      cw.querySelectorAll('.cw-cell input').forEach(inp => {
        const k = inp.parentElement.dataset.k;
        inp.addEventListener('focus', () => select(k));
        inp.addEventListener('click', () => { if (cur && cur.k === k && X.cell[k].words.length > 1) { dir = dir === 'h' ? 'v' : 'h'; select(k); } });
        inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-ZÑÁÉÍÓÚÜ]/g, '').normalize('NFD').replace(/(?!̃)[̀-ͯ]/g, '').normalize('NFC').slice(-1); inp.parentElement.classList.remove('bad', 'good'); if (inp.value) step(1); checkDone(); });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Backspace' && !inp.value) { e.preventDefault(); step(-1, true); }
          const m = {ArrowRight: [0, 1, 'h'], ArrowLeft: [0, -1, 'h'], ArrowDown: [1, 0, 'v'], ArrowUp: [-1, 0, 'v']}[e.key];
          if (m) { e.preventDefault(); const [r, c] = k.split(',').map(Number), nk = (r + m[0]) + ',' + (c + m[1]); dir = m[2]; if (X.cell[nk]?.ch) focus(nk); else select(k); }
        });
      });
      cw.querySelectorAll('.cw-clues li').forEach(li => li.onclick = () => { const p = X.placed.find(p => p.num + (p.dc ? 'h' : 'v') === li.dataset.w); dir = p.dc ? 'h' : 'v'; focus(p.r + ',' + p.c); });
      cw.querySelector('[data-new]').onclick = build;
      cw.querySelector('[data-check]').onclick = check;
      cw.querySelector('[data-hint]').onclick = hint;
      cw.querySelector('[data-n]').onclick = () => { if (!cur) return; const inp = inputAt(cur.k); inp.value = 'Ñ'; inp.dispatchEvent(new Event('input')); };
      cw.querySelector('[data-show]').onclick = () => { Object.entries(X.cell).forEach(([k, d]) => { if (d.ch) { inputAt(k).value = d.ch; inputAt(k).parentElement.classList.add('shown'); } }); msg('Aquí está la solución. ¡Prueba con un crucigrama nuevo!'); };
      cur = null;
    };
    const inputAt = k => cw.querySelector(`.cw-cell[data-k="${k}"] input`);
    const msg = h => cw.querySelector('.cw-msg').innerHTML = h;
    const wordAt = k => { const ws = X.cell[k].words; return ws.find(p => (dir === 'h') === !!p.dc) || ws[0]; };
    const select = k => {
      const p = wordAt(k); dir = p.dc ? 'h' : 'v'; cur = {k, p};
      cw.querySelectorAll('.cw-cell').forEach(c => c.classList.remove('in', 'at'));
      for (let i = 0; i < p.e[0].length; i++) cw.querySelector(`.cw-cell[data-k="${p.r + p.dr * i},${p.c + p.dc * i}"]`).classList.add('in');
      cw.querySelector(`.cw-cell[data-k="${k}"]`).classList.add('at');
      cw.querySelectorAll('.cw-clues li').forEach(li => li.classList.toggle('on', li.dataset.w === p.num + dir));
      cw.querySelector('.cw-now').innerHTML = `<b>${p.num} ${dir === 'h' ? 'horizontal' : 'vertical'}:</b> ${esc(p.e[2])}`;
    };
    const focus = k => { const inp = inputAt(k); inp.focus({preventScroll: true}); select(k); };
    const step = (d, erase) => {
      if (!cur) return; const p = cur.p, [r, c] = cur.k.split(',').map(Number), i = p.dr ? r - p.r : c - p.c, j = i + d;
      if (j < 0 || j >= p.e[0].length) return;
      const nk = (p.r + p.dr * j) + ',' + (p.c + p.dc * j); dir = p.dc ? 'h' : 'v'; focus(nk); if (erase) inputAt(nk).value = '';
    };
    const hint = () => {
      const p = cur ? cur.p : X.placed[0];
      for (let i = 0; i < p.e[0].length; i++) { const k = (p.r + p.dr * i) + ',' + (p.c + p.dc * i), inp = inputAt(k); if (inp.value !== p.e[0][i]) { inp.value = p.e[0][i]; inp.parentElement.classList.add('shown'); focus(k); msg(`💡 Una letra de <b>${p.num} ${p.dc ? 'horizontal' : 'vertical'}</b>.`); checkDone(); return; } }
      msg('Esta palabra ya está completa. 👍');
    };
    const check = () => {
      let bad = 0, empty = 0;
      Object.entries(X.cell).forEach(([k, d]) => { if (!d.ch) return; const inp = inputAt(k); if (!inp.value) { empty++; return; } const ok = inp.value === d.ch; inp.parentElement.classList.toggle('bad', !ok); inp.parentElement.classList.toggle('good', ok); if (!ok) bad++; });
      msg(bad ? `Hay ${bad} letra${bad > 1 ? 's' : ''} para revisar (en rojo).` : empty ? `¡Todo bien hasta ahora! Faltan ${empty} casillas.` : '¡Perfecto!');
      checkDone();
    };
    const checkDone = () => {
      const all = Object.entries(X.cell).filter(([, d]) => d.ch);
      if (all.every(([k, d]) => inputAt(k).value === d.ch) && !X.done) {
        X.done = true; all.forEach(([k]) => inputAt(k).parentElement.classList.add('good'));
        msg(`🎉 <b>¡Crucigrama completo!</b> Palabras: ${X.placed.map(p => `<a href="${DLE(p.e[1])}" target="_blank" rel="noopener" lang="es">${esc(p.e[1])}</a>`).join(', ')}.`);
        burst(cw.closest('.panel'));
      }
    };
    build();
  }

  /* =========================================================
     4. EXPRESIONES (unidades fraseológicas ES ↔ PT)
     ========================================================= */
  // [espanhol, equivalente em português, tipo de equivalência, nota]
  const EXP = [
    ['Estar en las nubes', 'Estar no mundo da lua', 'imagem diferente', 'Cuidado: «estar nas nuvens», em português, é estar muito feliz.'],
    ['Estar en el séptimo cielo', 'Estar nas nuvens', 'imagem diferente', 'Os dois falam de felicidade, com imagens do céu diferentes.'],
    ['Ponerse rojo como un tomate', 'Ficar vermelho como um pimentão', 'imagem parecida', 'Mesma ideia (vergonha), legumes diferentes.'],
    ['Estar hecho polvo', 'Estar um caco', 'imagem diferente', 'Cansaço extremo. Literalmente: «estar feito pó».'],
    ['Tomar el pelo', 'Tirar sarro da cara de alguém', 'imagem diferente', 'Enganar alguém de brincadeira. Literalmente: «pegar o cabelo».'],
    ['Estar como pez en el agua', 'Estar como peixe na água', 'mesma imagem', 'Equivalência total: mesma imagem e mesmo sentido.'],
    ['Costar un ojo de la cara', 'Custar os olhos da cara', 'mesma imagem', 'Em espanhol, um olho só basta!'],
    ['Ser pan comido', 'Ser moleza', 'imagem diferente', 'Algo muito fácil. Literalmente: «ser pão comido».'],
    ['Meter la pata', 'Pisar na bola', 'imagem diferente', 'Cometer uma gafe. Literalmente: «enfiar a pata».'],
    ['No pegar ojo', 'Não pregar o olho', 'imagem parecida', 'Não conseguir dormir.'],
    ['Ponerse las pilas', 'Se ligar', 'imagem parecida', 'Ficar atento, se esforçar. Literalmente: «colocar as pilhas».'],
    ['Estar hasta las narices', 'Estar de saco cheio', 'imagem diferente', 'Estar farto. Literalmente: «estar até o nariz».'],
    ['Tirar la toalla', 'Jogar a toalha', 'mesma imagem', 'Desistir. Vem do boxe nas duas línguas.'],
    ['Ser uña y carne', 'Ser unha e carne', 'mesma imagem', 'Amigos inseparáveis.'],
    ['Dormir como un tronco', 'Dormir como uma pedra', 'imagem parecida', 'Dormir profundamente: tronco em espanhol, pedra em português.'],
    ['Llover a cántaros', 'Chover canivetes', 'imagem diferente', 'Chuva muito forte. Literalmente: «chover a cântaros».'],
    ['Morirse de risa', 'Morrer de rir', 'mesma imagem', 'Rir muito.'],
    ['Hacer la vista gorda', 'Fazer vista grossa', 'mesma imagem', 'Fingir que não viu.'],
    ['Buscarle tres pies al gato', 'Procurar pelo em ovo', 'imagem diferente', 'Complicar o que é simples. Literalmente: «procurar três pés no gato».'],
    ['Más vale tarde que nunca', 'Antes tarde do que nunca', 'mesma imagem', 'Provérbio com equivalência quase total.'],
    ['En boca cerrada no entran moscas', 'Em boca fechada não entra mosquito', 'imagem parecida', 'Às vezes é melhor ficar calado.'],
    ['Tener la mosca detrás de la oreja', 'Estar com a pulga atrás da orelha', 'imagem parecida', 'Desconfiar. Mosca em espanhol, pulga em português.'],
    ['Quedarse de piedra', 'Ficar de queixo caído', 'imagem diferente', 'Ficar muito surpreso. Literalmente: «ficar de pedra».'],
    ['La gota que colma el vaso', 'A gota d’água', 'imagem parecida', 'O último problema que faz a paciência acabar.'],
    ['Tener los nervios de punta', 'Estar com os nervos à flor da pele', 'imagem diferente', 'Estar muito nervoso ou irritado.'],
    ['No tener pelos en la lengua', 'Não ter papas na língua', 'imagem parecida', 'Falar com franqueza. Pelos em espanhol, papas em português.'],
    ['Tener mariposas en el estómago', 'Sentir um frio na barriga', 'imagem diferente', 'Nervosismo ou paixão. Literalmente: «ter borboletas no estômago».'],
    ['Tener un nudo en la garganta', 'Ter um nó na garganta', 'mesma imagem', 'Vontade de chorar, emoção forte.'],
    ['Dar en el clavo', 'Acertar na mosca', 'imagem diferente', 'Acertar exatamente. Literalmente: «acertar no prego».'],
    ['Echar de menos', 'Sentir saudade', 'imagem diferente', 'Sentir falta de alguém ou de algo. Também se diz «extrañar».'],
  ];
  const ex = document.getElementById('expresiones');
  if (ex) {
    let round = [], sel = null, ok = 0, miss = 0;
    const start = () => {
      round = shuffle(EXP).slice(0, 6); sel = null; ok = 0; miss = 0;
      const L = shuffle(round.map((r, i) => ({i, t: r[0]}))), Rr = shuffle(round.map((r, i) => ({i, t: r[1]})));
      ex.innerHTML = `
        <div class="g-top"><h3 class="g-title">Expresiones con equivalencia<small>Une cada expresión del español con su equivalente en portugués. Primero toca una tarjeta de la izquierda y después una de la derecha.</small></h3>
          <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" style="--c:var(--plum);padding:6px 14px" data-new>↻ Nueva ronda</button></div></div>
        <div class="hud"><span>Aciertos: <b class="ok">0</b>/6</span><span>Errores: <b class="ms">0</b></span><span class="lgd"><i class="eq1"></i>mesma imagem <i class="eq2"></i>imagem parecida <i class="eq3"></i>imagem diferente</span></div>
        <div class="ex-cols"><div class="ex-col" lang="es"><h4>Español</h4>${L.map(x => `<button type="button" class="ex-card" data-side="es" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>
          <div class="ex-col" lang="pt-BR"><h4>Português</h4>${Rr.map(x => `<button type="button" class="ex-card" data-side="pt" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div></div>
        <div class="learn ex-msg" aria-live="polite">💡 Algumas expressões usam a mesma imagem nas duas línguas; outras dizem o mesmo com imagens diferentes. É a <b>equivalência</b> que importa na tradução.</div>`;
      ex.querySelectorAll('.ex-card').forEach(b => b.onclick = () => tap(b));
      ex.querySelector('[data-new]').onclick = start;
    };
    const tap = b => {
      if (b.classList.contains('done')) return;
      if (!sel || sel.dataset.side === b.dataset.side) { ex.querySelectorAll('.ex-card.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.i === b.dataset.i) {
        const r = round[+a.dataset.i], cls = {'mesma imagem': 'eq1', 'imagem parecida': 'eq2', 'imagem diferente': 'eq3'}[r[2]];
        [a, b].forEach(x => { x.classList.add('done', cls); x.disabled = true; });
        ok++; ex.querySelector('.ok').textContent = ok;
        ex.querySelector('.ex-msg').innerHTML = `✅ <b lang="es">${esc(r[0])}</b> = <b>${esc(r[1])}</b> <span class="eqtag ${cls}">${r[2]}</span><br>${esc(r[3])}`;
        if (ok === round.length) setTimeout(done, 700);
      } else {
        miss++; ex.querySelector('.ms').textContent = miss;
        [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); });
        ex.querySelector('.ex-msg').innerHTML = '🤔 Essas duas não são equivalentes. Tente de novo!';
      }
    };
    const done = () => {
      const best = store.get('exp'); if (best == null || miss < best) store.set('exp', miss);
      ex.innerHTML = `<div class="win"><div class="big">${miss === 0 ? '🏆' : miss <= 3 ? '🎉' : '👏'}</div><h3>${miss === 0 ? '¡Sin errores!' : '¡Ronda completa!'}</h3><p>${miss} error${miss === 1 ? '' : 'es'}${best != null ? ` · mejor marca: ${Math.min(best, miss)}` : ''}</p>
        <div class="glossary">${round.map(r => { const cls = {'mesma imagem': 'eq1', 'imagem parecida': 'eq2', 'imagem diferente': 'eq3'}[r[2]]; return `<div><b lang="es">${esc(r[0])}</b><br>${esc(r[1])}<br><span class="eqtag ${cls}">${r[2]}</span> <small>${esc(r[3])}</small></div>`; }).join('')}</div>
        <div class="row"><button type="button" class="btn" style="--c:var(--plum)" data-new>Otra ronda</button></div></div>`;
      ex.querySelector('[data-new]').onclick = start; burst(ex.closest('.panel'));
    };
    start();
  }

  /* =========================================================
     Dicionário da RAE: busca direta
     ========================================================= */
  const f = document.getElementById('rae-form');
  if (f) f.addEventListener('submit', e => {
    e.preventDefault(); const w = f.querySelector('input').value.trim().toLowerCase();
    if (w) window.open(DLE(w), '_blank', 'noopener');
  });
  document.querySelectorAll('[data-rae]').forEach(a => a.href = DLE(a.dataset.rae));
})();
