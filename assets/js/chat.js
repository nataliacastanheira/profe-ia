/* PROFE.IA · «El grupo»: chat simulado de jóvenes hispanohablantes (CC BY-NC-SA 4.0).
   Personajes ficticios. Conversaciones escritas por la autora con apoyo de IA.
   Nada de lo que el visitante escribe sale del navegador. */
(() => {
  const host = document.getElementById('chat'); if (!host) return;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const norm = s => s.toLowerCase().replace(/[¡!¿?.,]/g, '').trim();

  const M = {
    lu: {n: 'Lucía', f: '🇪🇸', c: '#C8462C', w: 'Madrid, España'},
    di: {n: 'Diego', f: '🇲🇽', c: '#2E7356', w: 'Guadalajara, México'},
    ya: {n: 'Yanelis', f: '🇨🇺', c: '#1F5E8C', w: 'La Habana, Cuba'},
    va: {n: 'Valen', f: '🇨🇴', c: '#B5862F', w: 'Medellín, Colombia'},
    ma: {n: 'Mateo', f: '🇵🇪', c: '#9B1C2E', w: 'Lima, Perú'},
    so: {n: 'Sofi', f: '🇧🇴', c: '#3E8E7A', w: 'Cochabamba, Bolivia'},
    ja: {n: 'Javi', f: '🇨🇱', c: '#7A3E8E', w: 'Valparaíso, Chile'},
    mt: {n: 'Martu', f: '🇦🇷', c: '#2C7FB8', w: 'Buenos Aires, Argentina'},
  };

  // jerga → [significado en portugués, dónde se usa]
  const GL = {
    'chamba': ['trabalho, tarefa', 'México, Centroamérica, Perú'],
    'qué bolá': ['e aí?', 'Cuba'],
    'superembullada': ['super empolgada', 'Cuba'],
    'quiubo': ['e aí? (de «¿qué hubo?»)', 'Colombia'],
    'parce': ['parceiro, amigo', 'Colombia'],
    'changos': ['garotos, a galera jovem', 'Bolivia'],
    'che': ['ei, ô (para chamar alguém)', 'Argentina, Uruguay, Paraguay, Bolivia'],
    'finde': ['fim de semana', 'España; muy usado en internet'],
    'bacán': ['legal, massa', 'Perú, Chile, Colombia'],
    'po': ['«pues» no fim da frase: «sí po», «ya po»', 'Chile'],
    'al toque': ['rapidinho, na hora', 'Perú, Argentina, Uruguay'],
    'mola': ['é legal («me mola» = eu curto)', 'España'],
    'ahorita': ['agorinha… ou daqui a pouco!', 'México'],
    'ya pues': ['tá bom, então', 'Bolivia, Perú'],
    'cachai': ['sacou? entendeu?', 'Chile'],
    're': ['muito («re copado»)', 'Argentina, Uruguay'],
    'copado': ['legal, maneiro', 'Argentina, Uruguay'],
    'causa': ['parceiro, amigo', 'Perú'],
    'tranqui': ['relaxa, calma', 'general, muy usado en internet'],
    'qué corte': ['que vergonha!', 'España'],
    'qué oso': ['que mico!', 'México'],
    'qué plancha': ['que mico!', 'Chile'],
    'qué palta': ['que vergonha! (palta = abacate)', 'Perú'],
    'palta': ['vergonha (e também abacate)', 'Perú'],
    'qué papelón': ['que vexame!', 'Argentina, Uruguay'],
    'no manches': ['não acredito! sério?', 'México'],
    'bien chido': ['muito legal', 'México'],
    'al tiro': ['já, na hora', 'Chile'],
    'jallalla': ['viva! (do aimará)', 'Bolivia'],
    'tqm': ['te quiero mucho', 'internet'],
    'ntp': ['no te preocupes', 'internet'],
    'chisme': ['fofoca', 'general'],
    'asu': ['nossa! (de «asu mare»)', 'Perú'],
    'qué fuerte': ['que loucura! nossa!', 'España'],
    'neta': ['sério? («la neta» = a verdade)', 'México'],
    'xd': ['risada (carinha rindo)', 'internet'],
    'copuchentos': ['fofoqueiros', 'Chile'],
    'pucha': ['poxa', 'Bolivia, Chile, Perú, Argentina'],
    'qué nota': ['que demais!', 'Colombia'],
    'posta': ['sério, de verdade', 'Argentina, Uruguay'],
    'ya fue': ['já era, deixa pra lá', 'Perú, Argentina'],
    'de una': ['bora! com certeza', 'Colombia, Ecuador'],
    'asere': ['mano, parceiro', 'Cuba'],
    'cringe': ['vergonha alheia', 'internet (del inglés)'],
    'tía': ['mana, amiga', 'España'],
    'mazo': ['muito', 'España (Madrid)'],
    'holi': ['oi (fofo)', 'internet'],
  };

  // {{texto}} o {{texto|clave}} marca una jerga. r = reacción de otro miembro.
  const SC = [
    {t: '🎉 Plan del finde', s: [
      ['lu', '¡Holaaa, gente! 👋 ¿Qué tal el día?'],
      ['di', '¿Qué onda? Aquí ando con mucha {{chamba}} de la escuela 😩'],
      ['ya', '¿{{Qué bolá}}? 🇨🇺 Yo estoy {{superembullada}} porque hoy es viernes 🎉', {r: '🔥'}],
      ['va', '¡{{Quiubo}}, {{parce|parce}}s! {{Holi}} 💛'],
      ['so', 'Hola, {{changos}} 🙌 Desde Cocha les mando sol ☀️'],
      ['mt', '{{Che}}, ¿hacemos la videollamada el {{finde}}? 📹'],
      ['ja', '¡{{Bacán}}! ¿El sábado, {{po}}? 🙋‍♀️'],
      ['ma', 'Yo me apunto {{al toque}} 🙌'],
      ['lu', '¡Me {{mola}} {{mazo}}! Pero ojo, que en Madrid es mucho más tarde 😅', {r: '😂'}],
      ['di', '¿A qué hora? {{Ahorita}} no sé si puedo 🤔'],
      ['so', '{{Ya, pues|ya pues}}: a las 3 de la tarde de Bolivia 🕒'],
      {ask: 'ja', q: 'Oye, ¿y tú te sumái, {{cachai}}? 👀', o: [
        ['¡De una! 🙌', 'va', '¡Eso! «{{De una}}» es lo que decimos en Colombia 😎'],
        ['¿Cachai? No entendí 😅', 'ja', 'Jaja, sorry 🙈 «¿{{Cachai}}?» = ¿entiendes? En Chile lo decimos todo el rato'],
        ['¡Me mola! 🇪🇸', 'lu', '¡Hablas como en Madrid! 😂🇪🇸']]},
      ['mt', '{{Re}} {{copado}}, entonces nos vemos el sábado 🧉'],
      ['ya', '📸 Mi gato Chicharito les dice hola 🐱', {r: '😍'}],
      ['ma', 'Jajaja, ¡qué {{bacán}} tu gato! 😂'],
      {free: true}]},
    {t: '😰 Examen oral', s: [
      ['va', 'Gente, mañana tengo examen oral de inglés y estoy nerviosísima 😰'],
      ['ma', '{{Tranqui}}, {{causa}}, te va a ir bien 💪', {r: '🫶'}],
      ['lu', 'Yo la semana pasada me quedé en blanco… ¡{{qué corte}}! 🙈'],
      ['di', 'Uy, a mí me pasó igual. ¡{{Qué oso}}! 😳'],
      ['ja', 'Acá decimos «¡{{qué plancha}}!» 😅'],
      ['ma', 'Y en Perú, «¡{{qué palta}}!» 🥑'],
      ['mt', 'Nosotros, «¡{{qué papelón}}!» jaja'],
      ['ya', '¡Cinco formas de decir lo mismo! 🤯', {r: '🤯'}],
      ['so', 'Lo importante es que nadie se burle, ¿no? Aquí nos apoyamos 🫶'],
      {ask: 'va', q: '¿Y tú qué haces cuando te pones nervioso o nerviosa? 🥺', o: [
        ['Respiro hondo y practico con amigos 🧘', 'va', '¡Buena idea! Mañana practico con ustedes 🫶'],
        ['Me pongo rojo como un tomate 🍅', 'lu', '¡Como yo! 🍅 Es normal, a todos nos pasa'],
        ['Me da palta, pero lo intento 🥑', 'ma', '¡Hablas como limeño! 🥑🇵🇪 Con {{palta}} igual se puede']]},
      ['di', '{{No manches}}, Valen, tú hablas inglés {{bien chido}} 😎'],
      ['ja', '{{Al tiro}} te mandamos audios de ánimo 🎧'],
      ['so', '¡{{Jallalla}}, Valen! 🎉', {r: '🎉'}],
      ['va', 'Ay, {{tqm}} 🥹 {{ntp}}, mañana les cuento'],
      {free: true}]},
    {t: '👀 El chisme', s: [
      ['mt', '{{Che}}, ¿vieron lo que pasó? 👀'],
      ['ya', '¿Qué cosa? Cuéntame el {{chisme}} 🍿'],
      ['mt', 'Mateo mandó un audio cantando… ¡al grupo de la profe! 🎤😂', {r: '😂'}],
      ['ma', 'Nooo, {{asu}} 🙈 Fue sin querer'],
      ['lu', '¡{{Qué fuerte}}, {{tía}}! Jajaja'],
      ['di', '¿{{Neta}}? Jajaja {{xd}}'],
      ['ja', 'No sean {{copuchentos}} jaja'],
      ['so', '{{Pucha}}, pobre Mateo 😅'],
      ['va', 'Pero la profe le respondió con un 👏 ¡{{Qué nota}}!'],
      ['mt', '{{Posta}}, ¡le encantó! 🎶', {r: '👏'}],
      {ask: 'ma', q: 'Y tú, ¿qué harías? 😩', o: [
        ['¡Me reiría también! 😂', 'ma', 'Jaja, sí, mejor reírse 🙌'],
        ['Mandaría un sticker 🙈 y listo', 'ya', '¡Eso, {{asere}}! Un sticker lo arregla todo 😂'],
        ['¡Qué cringe! 😬', 'lu', '«{{Cringe}}» = vergüenza ajena 😬 ¡pero fue gracioso!']]},
      ['di', 'Ya, ya, ¡Mateo es el artista del grupo! 🎤⭐'],
      ['ma', 'Jajaja, {{ya fue}}: el sábado canto para todos 🎶', {r: '❤️'}],
      {free: true}]},
  ];

  const nice = ['¡Jajaja, me encanta! 😂', '¡Totalmente! 🙌', '🫶🫶', '¡Qué bueno leerte! 💛', '¡Eso! 🔥', '¡Bienvenid@ al grupo! 🎉'];
  const fmt = s => esc(s).replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (_, t, k) => {
    const key = norm(k || t);
    return GL[key] ? `<button type="button" class="jg" data-k="${esc(key)}">${t}</button>` : t;
  });

  host.innerHTML = `
    <div class="chat-ui">
      <div class="phone" lang="es">
        <div class="ph-top"><span class="ph-av">🌎</span><div><b>Intercambio · Español sin fronteras</b><small>${Object.values(M).map(m => m.n).join(', ')}, tú</small></div></div>
        <div class="ph-tabs" role="tablist">${SC.map((s, i) => `<button type="button" role="tab" data-s="${i}" aria-selected="${i === 0}">${esc(s.t)}</button>`).join('')}</div>
        <div class="ph-body" aria-live="polite"></div>
        <div class="ph-pop" hidden></div>
        <div class="ph-foot"></div>
      </div>
      <aside class="chat-side">
        <div class="chat-ctrl"><button type="button" class="btn sm" data-play>⏸ Pausar</button>
          <label>Velocidade <select data-speed><option value="0.6">lenta</option><option value="1" selected>normal</option><option value="1.8">rápida</option></select></label>
          <button type="button" class="btn sm ghost" data-restart>↺ Recomeçar</button></div>
        <p class="small">Toque nas <span class="jg demo">palavras sublinhadas</span> para ver o significado. Toque em uma mensagem para reagir com um emoji. Quando o grupo falar com você, escolha uma resposta ou escreva.</p>
        <h4>📒 Mi glosario del chat <span class="gl-n">0/${Object.keys(GL).length}</span></h4>
        <ul class="gl-list"><li class="small">As jergas que você tocar aparecem aqui.</li></ul>
        <button type="button" class="btn sm ghost" data-dl hidden>⬇️ Baixar meu glossário</button>
        <p class="small muted">Personagens fictícios. Conversa escrita pela autora com apoio de IA; gírias mudam rápido e variam por região e idade. Nada do que você escreve sai do seu navegador.</p>
      </aside>
    </div>`;

  const body = host.querySelector('.ph-body'), foot = host.querySelector('.ph-foot'), pop = host.querySelector('.ph-pop');
  const list = host.querySelector('.gl-list'), cnt = host.querySelector('.gl-n'), dl = host.querySelector('[data-dl]');
  const playBtn = host.querySelector('[data-play]');
  let sc = 0, i = 0, timer = null, playing = true, speed = 1, waiting = false, run = 0, busy = false;
  const seen = new Set();

  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const bubble = (who, html, opt = {}) => {
    const me = who === 'me', m = M[who];
    const d = document.createElement('div');
    d.className = 'msg' + (me ? ' me' : '');
    d.innerHTML = `${me ? '' : `<span class="av" style="--c:${m.c}" title="${esc(m.w)}">${m.f}</span>`}<div class="bb" tabindex="0">${me ? '' : `<b style="color:${m.c}">${esc(m.n)} <small>${esc(m.w)}</small></b>`}<p>${html}</p><span class="rx"></span></div>`;
    body.appendChild(d); scroll();
    if (opt.r) setTimeout(() => addRx(d, opt.r), 700 / speed);
    return d;
  };
  const addRx = (d, e) => { const rx = d.querySelector('.rx'); const s = document.createElement('i'); s.textContent = e; rx.appendChild(s); };
  const typing = who => {
    const d = document.createElement('div'); d.className = 'msg typing';
    d.innerHTML = `<span class="av" style="--c:${M[who].c}">${M[who].f}</span><div class="bb"><small>${esc(M[who].n)} está escribiendo</small><span class="dots"><i></i><i></i><i></i></span></div>`;
    body.appendChild(d); scroll(); return d;
  };
  const say = (who, text, opt, next) => {
    const my = run, t = typing(who); busy = true;
    timer = setTimeout(() => { if (my !== run) return; busy = false; t.remove(); bubble(who, fmt(text), opt); next && next(); }, (700 + Math.min(text.length, 90) * 18) / speed);
  };

  const step = () => {
    if (!playing || waiting || busy) return;
    const s = SC[sc].s, it = s[i];
    if (!it) return;
    const my = run;
    if (Array.isArray(it)) {
      say(it[0], it[1], it[2] || {}, () => { if (my !== run) return; i++; timer = setTimeout(step, 450 / speed); });
    } else if (it.ask) {
      say(it.ask, it.q, {}, () => {
        if (my !== run) return; waiting = true;
        foot.innerHTML = `<div class="qr">${it.o.map((o, k) => `<button type="button" data-o="${k}">${esc(o[0])}</button>`).join('')}</div>`;
        foot.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
          const o = it.o[+b.dataset.o]; foot.innerHTML = ''; bubble('me', esc(o[0]));
          say(o[1], o[2], {}, () => { if (my !== run) return; waiting = false; i++; timer = setTimeout(step, 600 / speed); });
        });
      });
    } else if (it.free) {
      waiting = true;
      foot.innerHTML = `<form class="fr"><input type="text" maxlength="160" placeholder="Escribe al grupo… (usa una jerga 😉)" aria-label="Tu mensaje al grupo"><button type="submit" aria-label="Enviar">➤</button></form>
        <div class="fr-next">${sc < SC.length - 1 ? `<button type="button" class="link" data-next>Próxima conversa: ${esc(SC[sc + 1].t)} →</button>` : `<span class="small">🎉 Fim das conversas. Releia, reaja e escreva mais!</span>`}</div>`;
      const f = foot.querySelector('form'), inp = f.querySelector('input');
      f.onsubmit = e => {
        e.preventDefault(); const v = inp.value.trim(); if (!v) return; inp.value = '';
        bubble('me', esc(v));
        const n = norm(v), hit = Object.keys(GL).sort((a, b) => b.length - a.length).find(k => new RegExp(`(^|\\s)${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`).test(n));
        const ks = Object.keys(M), who = ks[Math.floor(Math.random() * ks.length)];
        const txt = hit ? `¡Usaste «{{${hit}}}»! 🔥 Eso se dice en ${GL[hit][1]}.` : nice[Math.floor(Math.random() * nice.length)];
        say(who, txt, {r: hit ? '🔥' : null});
      };
      const nx = foot.querySelector('[data-next]'); if (nx) nx.onclick = () => go(sc + 1);
    }
  };

  const go = n => {
    run++; clearTimeout(timer); busy = false; sc = n; i = 0; waiting = false; body.innerHTML = ''; foot.innerHTML = ''; pop.hidden = true;
    body.insertAdjacentHTML('beforeend', `<p class="ph-sys">${esc(SC[n].t)} · hoy</p>`);
    host.querySelectorAll('.ph-tabs button').forEach(b => b.setAttribute('aria-selected', +b.dataset.s === n));
    playing = true; playBtn.textContent = '⏸ Pausar'; timer = setTimeout(step, 400);
  };

  const addGl = k => {
    if (seen.has(k)) return; seen.add(k);
    if (seen.size === 1) list.innerHTML = '';
    list.insertAdjacentHTML('beforeend', `<li><b lang="es">${esc(k)}</b> = ${esc(GL[k][0])} <small>${esc(GL[k][1])}</small></li>`);
    cnt.textContent = `${seen.size}/${Object.keys(GL).length}`; dl.hidden = false;
  };

  host.addEventListener('click', e => {
    const j = e.target.closest('.jg:not(.demo)');
    if (j) {
      const k = j.dataset.k, g = GL[k];
      pop.innerHTML = `<b lang="es">${esc(k)}</b><span>${esc(g[0])}</span><small>📍 ${esc(g[1])}</small><button type="button" aria-label="Fechar">✕</button>`;
      pop.hidden = false; pop.querySelector('button').onclick = () => { pop.hidden = true; };
      clearTimeout(pop._t); pop._t = setTimeout(() => { pop.hidden = true; }, 6000);
      addGl(k); return;
    }
    const bb = e.target.closest('.msg:not(.typing) .bb');
    if (bb && !e.target.closest('.rxbar')) {
      host.querySelectorAll('.rxbar').forEach(x => x.remove());
      const bar = document.createElement('span'); bar.className = 'rxbar';
      bar.innerHTML = ['❤️', '😂', '😮', '😢', '👏'].map(x => `<button type="button">${x}</button>`).join('');
      bb.appendChild(bar);
      bar.querySelectorAll('button').forEach(b => b.onclick = ev => { ev.stopPropagation(); addRx(bb.closest('.msg'), b.textContent); bar.remove(); });
      return;
    }
    if (!e.target.closest('.rxbar')) host.querySelectorAll('.rxbar').forEach(x => x.remove());
  });
  host.querySelectorAll('.ph-tabs button').forEach(b => b.onclick = () => go(+b.dataset.s));
  playBtn.onclick = () => { playing = !playing; playBtn.textContent = playing ? '⏸ Pausar' : '▶ Continuar'; if (playing) step(); };
  host.querySelector('[data-speed]').onchange = e => { speed = +e.target.value; };
  host.querySelector('[data-restart]').onclick = () => go(sc);
  dl.onclick = () => {
    const txt = 'Mi glosario del chat · PROFE.IA\n\n' + [...seen].map(k => `${k} = ${GL[k][0]} (${GL[k][1]})`).join('\n') + '\n';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: 'text/plain'})); a.download = 'mi-glosario-del-chat.txt'; a.click();
  };

  // começa quando a seção aparece na tela
  let started = false;
  const start = () => { if (!started) { started = true; go(0); } };
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { start(); o.disconnect(); } }, {threshold: .3}).observe(host.querySelector('.phone'));
  else start();
})();
