/* PROFE.IA · Memoria de las emociones + Quiz: verbos y emociones
   Textos originais escritos para o PROFE.IA (CC BY-NC-SA 4.0). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const store = {get: k => { try { return JSON.parse(localStorage.getItem('profeia.' + k)); } catch (e) { return null; } },
                 set: (k, v) => { try { localStorage.setItem('profeia.' + k, JSON.stringify(v)); } catch (e) {} }};
  const say = t => { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = .9; const v = speechSynthesis.getVoices().find(v => /^es/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); };
  const burst = host => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
    const cols = ['#F2B84B', '#D94F7A', '#1F6B7A', '#7A3E8E', '#C8462C', '#3BA776'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i'), x = Math.random() * 100, d = 1.6 + Math.random() * 1.6;
      p.style.cssText = `position:absolute;left:${x}%;top:-12px;width:${6 + Math.random() * 6}px;height:${10 + Math.random() * 8}px;background:${cols[i % cols.length]};border-radius:2px;opacity:.95`;
      p.animate([{transform: 'translateY(0) rotate(0)'}, {transform: `translate(${(Math.random() - .5) * 160}px, ${host.clientHeight + 40}px) rotate(${Math.random() * 720}deg)`}], {duration: d * 1000, easing: 'cubic-bezier(.3,.6,.5,1)', delay: Math.random() * 300, fill: 'forwards'});
      box.appendChild(p);
    }
    host.style.position = 'relative'; host.appendChild(box); setTimeout(() => box.remove(), 3600);
  };
  window.PI = {shuffle, esc, store, say, burst};

  /* ---------- MEMORIA ---------- */
  const LEVELS = {
    caras: {name: 'Caras', pairs: 8, desc: 'Une cada cara con su emoción.', items: [
      ['😄', 'la alegría', '¡Qué alegría verte otra vez!'],
      ['😢', 'la tristeza', 'Siento tristeza cuando un amigo se muda.'],
      ['😨', 'el miedo', 'Me dan miedo las tormentas.'],
      ['😠', 'el enfado', 'Estoy enfadado porque nadie me escuchó. (En América se dice también «el enojo».)'],
      ['😮', 'la sorpresa', '¡Qué sorpresa! No te esperaba.'],
      ['😳', 'la vergüenza', 'Me da vergüenza cantar en público.'],
      ['😬', 'los nervios', 'Antes del examen me pongo nervioso.'],
      ['🥱', 'el aburrimiento', '¡Qué aburrimiento! No hay nada que hacer.'],
      ['🥰', 'el cariño', 'Le tengo mucho cariño a mi abuela.'],
      ['😌', 'la calma', 'Respiro hondo y siento calma.'],
      ['😴', 'el cansancio', 'Después del partido, estoy muerto de cansancio.'],
      ['🤩', 'la ilusión', '¡Qué ilusión! Mañana empiezan las vacaciones.'],
    ]},
    situaciones: {name: 'Situaciones', pairs: 6, desc: 'Une cada situación con la emoción que provoca.', items: [
      ['Me caí delante de toda la clase.', 'la vergüenza', '«Me da vergüenza» = tenho vergonha.'],
      ['Echo de menos a mis abuelos, que viven lejos.', 'la nostalgia', 'Echar de menos = extrañar = sentir falta.'],
      ['¡Por fin terminé el examen más difícil!', 'el alivio', '¡Uf, qué alivio! = Ufa, que alívio!'],
      ['Mi hermana ganó el campeonato de ajedrez.', 'el orgullo', 'Estoy orgullosa de mi hermana.'],
      ['Mañana empiezo en una escuela nueva.', 'los nervios', 'Estoy nervioso = estou nervoso, ansioso.'],
      ['Hay una araña enorme en mi cama.', 'el miedo', '¡Qué miedo! Me dan miedo las arañas.'],
      ['Mi amigo rompió mi bici y no me pidió perdón.', 'el enfado', 'Estoy enfadado / enojado = estou bravo.'],
      ['¡Nos vamos de viaje a la playa!', 'la ilusión', 'Ilusión = alegria com expectativa. ¡Qué ilusión!'],
    ]},
    falsos: {name: 'Falsos amigos', pairs: 6, desc: 'Une la palabra en español con su significado en portugués.', items: [
      ['extrañar', 'sentir falta', 'Extraño a mi familia = Sinto falta da minha família.'],
      ['embarazada', 'grávida', 'Envergonhada, em espanhol, é «avergonzada».'],
      ['exquisito', 'delicioso', 'Esquisito, em espanhol, é «raro».'],
      ['enojado', 'zangado', 'Enjoado, em espanhol, é «mareado».'],
      ['molestar', 'incomodar', 'Me molesta el ruido = O barulho me incomoda.'],
      ['un rato', 'um momento', 'Espera un rato. O animal rato é «ratón».'],
      ['el apellido', 'o sobrenome', 'Apelido, em espanhol, é «apodo».'],
      ['la ilusión', 'a empolgação', 'Também pode ser «ilusão», mas muitas vezes é alegria pelo que vai acontecer.'],
    ]},
  };
  const mem = $('#memoria');
  if (mem) {
    let level = 'caras', first = null, lock = false, moves = 0, found = 0, deck = [], set = [], t0 = 0, timer = 0;
    const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const start = () => {
      const L = LEVELS[level]; clearInterval(timer);
      set = shuffle(L.items).slice(0, L.pairs).map((it, id) => ({id, a: it[0], b: it[1], ex: it[2]}));
      deck = shuffle(set.flatMap(p => [{id: p.id, side: 'a', txt: p.a}, {id: p.id, side: 'b', txt: p.b}]));
      first = null; lock = false; moves = 0; found = 0; t0 = 0;
      const best = store.get('mem.' + level);
      mem.innerHTML = `
        <div class="g-top"><h3 class="g-title">Memoria de las emociones<small>${L.desc} Gira dos cartas por vez.</small></h3>
          <div class="seg" role="group" aria-label="Nivel">${Object.entries(LEVELS).map(([k, v]) => `<button type="button" data-l="${k}" aria-pressed="${k === level}">${v.name}</button>`).join('')}</div></div>
        <div class="hud"><span>Movimientos: <b class="mv">0</b></span><span>Parejas: <b class="pf">0</b>/${L.pairs}</span><span>Tiempo: <b class="tm">0:00</b></span>${best ? `<span>Récord: <b>${best.m}</b> mov.</span>` : ''}<div style="margin-left:auto"><button type="button" class="btn ghost" style="--c:var(--plum);padding:6px 14px" data-new>↻ Nueva partida</button></div></div>
        <div class="board ${L.pairs === 6 ? 'sitb' : ''}">${deck.map((c, i) => `<button type="button" class="card" data-i="${i}" aria-label="Carta ${i + 1}, boca abajo"><span class="b" aria-hidden="true">?</span><span class="f ${level === 'caras' && c.side === 'a' ? 'emo' : level === 'situaciones' && c.side === 'a' ? 'sit' : ''}" ${level === 'falsos' && c.side === 'b' ? 'lang="pt-BR"' : ''}>${esc(c.txt)}</span></button>`).join('')}</div>
        <div class="learn" aria-live="polite">💡 Cuando encuentres una pareja, aquí aparece un ejemplo de uso.</div>`;
      if (level === 'falsos') mem.querySelectorAll('.card').forEach((el, i) => { if (deck[i].side === 'b') el.querySelector('.f').style.color = 'var(--teal)'; });
      mem.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = b.dataset.l; start(); });
      mem.querySelector('[data-new]').onclick = start;
      mem.querySelectorAll('.card').forEach(el => el.onclick = () => flip(el));
    };
    const tick = () => { mem.querySelector('.tm').textContent = fmt(Math.floor((Date.now() - t0) / 1000)); };
    const flip = el => {
      if (lock || el.classList.contains('up') || el.classList.contains('ok')) return;
      if (!t0) { t0 = Date.now(); timer = setInterval(tick, 500); }
      const c = deck[+el.dataset.i]; el.classList.add('up'); el.setAttribute('aria-label', c.txt);
      if (!first) { first = el; return; }
      moves++; mem.querySelector('.mv').textContent = moves;
      const a = deck[+first.dataset.i];
      if (a.id === c.id) {
        [first, el].forEach(x => { x.classList.remove('up'); x.classList.add('ok'); x.disabled = true; });
        found++; mem.querySelector('.pf').textContent = found;
        const p = set[c.id], word = level === 'falsos' ? p.a : p.b;
        mem.querySelector('.learn').innerHTML = `✅ <b lang="es">${esc(level === 'falsos' ? `${p.a} = ${p.b}` : p.b)}</b> <button type="button" class="copy" style="background:var(--paper2);color:var(--ink);border-color:var(--rule)" aria-label="Ouvir a pronúncia">🔊 Escuchar</button><br><span lang="es">${esc(p.ex)}</span>`;
        mem.querySelector('.learn .copy').onclick = () => say(word);
        first = null;
        if (found === set.length) setTimeout(win, 650);
      } else {
        lock = true; const f = first; first = null;
        setTimeout(() => { [f, el].forEach(x => x.classList.add('no')); }, 350);
        setTimeout(() => { [f, el].forEach(x => { x.classList.remove('up', 'no'); x.setAttribute('aria-label', 'Carta boca abajo'); }); lock = false; }, 1100);
      }
    };
    const win = () => {
      clearInterval(timer);
      const n = set.length, s = moves <= n + 3 ? 3 : moves <= n * 2 ? 2 : 1, secs = Math.floor((Date.now() - t0) / 1000);
      const best = store.get('mem.' + level); const rec = !best || moves < best.m; if (rec) store.set('mem.' + level, {m: moves});
      mem.innerHTML = `<div class="win"><div class="big">${s === 3 ? '🏆' : s === 2 ? '🎉' : '👏'}</div><h3>${s === 3 ? '¡Increíble!' : s === 2 ? '¡Muy bien!' : '¡Lo lograste!'}</h3>
        <div class="stars" aria-label="${s} de 3 estrellas">${'★'.repeat(s)}<span style="opacity:.2">${'★'.repeat(3 - s)}</span></div>
        <p>${moves} movimientos · ${fmt(secs)}${rec ? ' · <b>¡Nuevo récord!</b>' : ''}</p>
        <div class="glossary">${set.map(p => `<div><b>${esc(level === 'falsos' ? p.a + ' = ' + p.b : (level === 'caras' ? p.a + ' ' : '') + p.b)}</b><br>${esc(p.ex)}</div>`).join('')}</div>
        <div class="row"><button type="button" class="btn" style="--c:var(--plum)" data-again>Jugar otra vez</button>${Object.entries(LEVELS).filter(([k]) => k !== level).map(([k, v]) => `<button type="button" class="btn ghost" style="--c:var(--plum)" data-l="${k}">Nivel: ${v.name}</button>`).join('')}</div></div>`;
      burst(mem.closest('.panel'));
      mem.querySelector('[data-again]').onclick = start;
      mem.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = b.dataset.l; start(); });
    };
    start();
  }

  /* ---------- QUIZ ---------- */
  // [categoria, tipo, enunciado (___ = lacuna), [correta, ...distratores], explicação, dica]
  const Q = [
    ['emo', 'Emociones', 'Cuando hablo en público, me pongo rojo como un tomate. Siento ___.', ['vergüenza', 'embarazo', 'orgullo', 'alivio'], 'Vergüenza = vergonha. Cuidado: «embarazo» é gravidez!'],
    ['emo', 'Falsos amigos', 'Una amiga te dice: «¡Estoy embarazada!». ¿Qué te está contando?', ['Que está grávida', 'Que está envergonhada', 'Que está atrapalhada', 'Que está cansada'], 'Embarazada = grávida. Envergonhada, em espanhol, é «avergonzada».'],
    ['emo', 'Falsos amigos', '«Extraño mucho a mis abuelos.» ¿Qué significa?', ['Sinto muita falta dos meus avós', 'Estranho muito os meus avós', 'Não conheço os meus avós', 'Brigo muito com os meus avós'], 'Extrañar = sentir falta. Também se diz «echar de menos».'],
    ['emo', 'Emociones', '¡Mañana nos vamos de vacaciones! Estoy muy ___.', ['ilusionado', 'decepcionado', 'aburrido', 'enfadado'], 'Estar ilusionado = estar empolgado, com uma expectativa alegre.'],
    ['emo', 'Ser o estar', 'Mi hermano ___ aburrido: no hay nada que hacer en casa.', ['está', 'es', 'tiene', 'hace'], 'Estado do momento → estar: estar aburrido = estar entediado. «Ser aburrido» = ser chato.'],
    ['emo', 'Ser o estar', 'Esa película ___ muy aburrida: me dormí en la mitad.', ['es', 'tiene', 'siente', 'hace'], 'Característica do filme → ser: la película es aburrida = o filme é chato.'],
    ['emo', 'Preposiciones', 'Estoy muy orgullosa ___ ti.', ['de', 'con', 'en', 'a'], 'Estar orgulloso/a de alguien = ter orgulho de alguém.'],
    ['emo', 'Preposiciones', '¡Hola, Marta! Me alegro ___ verte.', ['de', 'en', 'con', 'a'], 'Alegrarse de + infinitivo: me alegro de verte = que bom te ver.'],
    ['emo', 'Expresiones', '«¡Qué rabia! Perdí el autobús otra vez.» ¿Qué siente esta persona?', ['Irritação', 'Alegria', 'Medo', 'Vergonha'], '¡Qué rabia! = Que raiva! Expressa irritação ou frustração.'],
    ['emo', 'Expresiones', 'Después del maratón, Lucía dice: «Estoy hecha polvo». ¿Cómo está?', ['Muito cansada', 'Muito suja', 'Muito feliz', 'Muito nervosa'], 'Estar hecho/a polvo = estar exausto/a, «moído/a».'],
    ['emo', 'Emociones', '«Tengo ___ de mi hermano porque mis padres solo hablan de él.»', ['celos', 'cariño', 'calma', 'alivio'], 'Tener celos (de alguien) = ter ciúme.'],
    ['emo', 'Expresiones', 'Un amigo te cuenta una noticia triste. Tú respondes: «Lo ___ mucho».', ['siento', 'sento', 'sinto', 'sientes'], 'Lo siento (mucho) = sinto muito. Sentir → yo siento.'],
    ['emo', 'Falsos amigos', '«¡Esta tarta está exquisita!» ¿Qué quiere decir?', ['Que está deliciosa', 'Que está esquisita', 'Que está estragada', 'Que está fria'], 'Exquisito = delicioso. «Esquisito», em espanhol, é «raro».'],
    ['emo', 'Emociones', 'Estoy ___: tengo cinco exámenes y dos trabajos esta semana.', ['agobiado', 'ilusionado', 'aliviado', 'tranquilo'], 'Estar agobiado = estar sobrecarregado, sufocado.'],
    ['emo', 'Emociones', '«¡Uf, qué ___! El médico dijo que no es nada grave.»', ['alivio', 'miedo', 'rabia', 'asco'], 'Alivio = alívio, quando uma preocupação passa.'],
    ['emo', 'Expresiones', 'Ana nunca presta atención: siempre está en las nubes. ¿Cómo está Ana?', ['Distraída', 'Muito alegre', 'Apaixonada', 'Com medo'], 'Estar en las nubes = estar distraído, com a cabeça longe.'],
    ['emo', 'Emociones', '¿Cuál de estas palabras NO es una emoción?', ['el cuchillo', 'la ternura', 'la nostalgia', 'el asombro'], 'Cuchillo = faca. Ternura, nostalgia e asombro (espanto, admiração) são emoções.'],
    ['emo', 'Variedades', 'En México dicen «estoy enojado». En España es más común decir «estoy ___».', ['enfadado', 'enojoso', 'enjoado', 'asustado'], 'Enojado (América) e enfadado (Espanha) = zangado, bravo. «Enjoado», em espanhol, é «mareado».'],
    ['emo', 'Emociones', 'Mi abuela siempre me cuida. Le tengo mucho ___.', ['cariño', 'celos', 'asco', 'susto'], 'Tenerle cariño a alguien = ter carinho, afeto por alguém.'],
    ['emo', 'Falsos amigos', '«Espérame un rato, ya vuelvo.» ¿Qué es «un rato»?', ['Um momento', 'Um rato', 'Um recado', 'Um ruído'], 'Un rato = um tempinho. O animal rato, em espanhol, é «ratón».'],

    ['verb', 'Gustar y similares', 'A mí me ___ los días de lluvia.', ['gustan', 'gusta', 'gusto', 'gustas'], 'Com gustar, o verbo concorda com o que agrada: los días (plural) → me gustan.'],
    ['verb', 'Gustar y similares', 'A mis padres les ___ bailar salsa.', ['encanta', 'encantan', 'encantamos', 'encantas'], 'Com infinitivo (bailar), o verbo fica no singular: les encanta bailar.'],
    ['verb', 'Gustar y similares', '¿A ti te ___ los exámenes?', ['preocupan', 'preocupa', 'preocupas', 'preocupo'], 'Los exámenes (plural) → te preocupan.'],
    ['verb', 'Gustar y similares', 'A Pedro le ___ vergüenza bailar.', ['da', 'dan', 'doy', 'das'], 'Dar vergüenza funciona como gustar: le da vergüenza bailar.'],
    ['verb', 'Gustar y similares', 'Me ___ miedo las arañas.', ['dan', 'da', 'doy', 'damos'], 'Las arañas (plural) → me dan miedo.'],
    ['verb', 'Gustar y similares', 'Me ___ la cabeza de tanto estudiar.', ['duele', 'dole', 'duelen', 'dolo'], 'Doler funciona como gustar: me duele la cabeza; me duelen los pies.', 'doler'],
    ['verb', 'Presente', 'Hoy me ___ mucho mejor, gracias.', ['siento', 'sento', 'sinto', 'sente'], 'Sentirse muda e → ie no presente: me siento, te sientes, se siente.', 'sentirse, yo'],
    ['verb', 'Presente', 'Ella siempre se ___ cuando ve videos de gatos.', ['ríe', 'rie', 'reí', 'rió'], 'Reírse no presente: me río, te ríes, se ríe (com acento).', 'reírse'],
    ['verb', 'Presente', '¿Por qué ___ tan triste hoy, Pablo?', ['estás', 'eres', 'está', 'estoy'], 'Estado de ânimo → estar. Tú estás.'],
    ['verb', 'Presente', 'Mis amigos ___ muy emocionados con el concierto.', ['están', 'son', 'estan', 'está'], 'Ellos están (com acento no a).'],
    ['verb', 'Presente', 'Yo te ___ de menos, amiga.', ['echo', 'hecho', 'echa', 'echas'], 'Echar de menos = sentir falta. Yo echo (sem h). «Hecho» é particípio de hacer.', 'echar'],
    ['verb', 'Pretérito', 'Ayer mi hermano se ___ muy nervioso en la entrevista.', ['puso', 'ponió', 'pusó', 'pone'], 'Ponerse é irregular no pretérito: me puse, te pusiste, se puso (sem acento).', 'ponerse'],
    ['verb', 'Pretérito', 'El verano pasado nosotros nos ___ mucho en la playa.', ['divertimos', 'divirtimos', 'divertemos', 'divirtieron'], 'Nosotros nos divertimos; a mudança e → i só aparece na 3ª pessoa: se divirtió, se divirtieron.', 'divertirse'],
    ['verb', 'Pretérito', 'Anoche no ___ nada por los nervios.', ['dormí', 'durmí', 'dormió', 'durmió'], 'Dormir no pretérito: yo dormí; él durmió (o → u só na 3ª pessoa).', 'dormir, yo'],
    ['verb', 'Pretérito', 'Cuando vi la nota del examen, me ___ muy contenta.', ['puse', 'pusé', 'poní', 'ponió'], 'Yo me puse: pretérito irregular, sem acento.', 'ponerse, yo'],
    ['verb', 'Imperfecto', 'Cuando era niña, ___ miedo de los payasos.', ['tenía', 'teniba', 'tení', 'tenió'], 'Hábitos e descrições do passado → imperfeito: tenía.', 'tener, yo'],
    ['verb', 'Imperfecto', 'De pequeños, mi abuela nos ___ cuentos todas las noches.', ['contaba', 'cuentaba', 'contió', 'contía'], 'Ação habitual no passado → imperfeito: contaba. O ditongo (cuento) só aparece no presente.', 'contar'],
    ['verb', 'Gerundio y participio', 'Estoy ___ mucho estrés esta semana.', ['sintiendo', 'sentiendo', 'sentido', 'sentando'], 'Gerúndio de sentir: sintiendo (e → i).', 'sentir'],
    ['verb', 'Gerundio y participio', 'Nunca me he ___ tan feliz como hoy.', ['sentido', 'sintido', 'sentado', 'sentío'], 'Particípio de sentir: sentido. Cuidado: «sentado» vem de sentarse!', 'sentirse'],
    ['verb', 'Imperativo', '¡No te ___, todo va a salir bien!', ['preocupes', 'preocupas', 'preocupa', 'preocupe'], 'O imperativo negativo usa o subjuntivo: no te preocupes.', 'preocuparse, tú'],
    ['verb', 'Imperativo', '¡___! Respira hondo y cuenta hasta diez.', ['Cálmate', 'Te calmas', 'Calmarte', 'Cálmanos'], 'Imperativo afirmativo de tú: calma + te → cálmate (com acento).', 'calmarse, tú'],
    ['verb', 'Subjuntivo', 'Me molesta que la gente ___ en el cine.', ['hable', 'habla', 'hablar', 'hablará'], 'Verbo de emoção + que + outra pessoa → subjuntivo: me molesta que hable.', 'hablar'],
    ['verb', 'Subjuntivo', 'Me alegra mucho que ___ a mi cumpleaños.', ['vengas', 'vienes', 'venir', 'vendrás'], 'Me alegra que + subjuntivo: que vengas.', 'venir, tú'],
    ['verb', 'Subjuntivo', '¡Ojalá mañana ___ buen tiempo!', ['haga', 'hace', 'hará', 'hacer'], 'Ojalá + subjuntivo: ojalá haga buen tiempo.', 'hacer'],
  ];
  const CATS = {emo: ['😊', 'Emociones', 'vocabulario, expresiones y falsos amigos'], verb: ['🔤', 'Verbos', 'gustar, presente, pasado, subjuntivo'], mix: ['🎲', 'Mezcla', 'un poco de todo']};
  const quiz = $('#quiz');
  if (quiz) {
    let cat = 'mix', qs = [], i = 0, score = 0, streak = 0, errs = [], answered = false;
    const menu = () => {
      quiz.innerHTML = `<div class="q-start"><h3 class="g-title">Quiz: verbos y emociones</h3><p>10 preguntas por partida, con explicación después de cada respuesta. Elige un tema:</p>
        <div class="cats">${Object.entries(CATS).map(([k, [e, n, d]]) => { const b = store.get('quiz.' + k); return `<button type="button" class="cat" data-c="${k}" style="--c:var(--plum)"><span class="e">${e}</span><b lang="es">${n}</b><span lang="es">${d}${b != null ? ` · récord ${b}/10` : ''}</span></button>`; }).join('')}</div>
        <p class="best">Dica: no computador, responda com as teclas 1 a 4 e avance com Enter.</p></div>`;
      quiz.querySelectorAll('.cat').forEach(b => b.onclick = () => { cat = b.dataset.c; play(); });
    };
    const play = () => {
      const pool = cat === 'mix' ? Q : Q.filter(q => q[0] === cat);
      qs = shuffle(pool).slice(0, 10).map(q => ({cat: q[0], kind: q[1], text: q[2], right: q[3][0], opts: shuffle(q[3]), x: q[4], hint: q[5]}));
      i = 0; score = 0; streak = 0; errs = []; show();
    };
    const show = () => {
      const q = qs[i]; answered = false;
      const text = esc(q.text).replace('___', '<span class="gap">&nbsp;</span>') + (q.hint ? ` <small style="font:italic 400 .7em 'Source Serif',serif;color:var(--muted)">(${esc(q.hint)})</small>` : '');
      quiz.innerHTML = `<div class="q-meta"><span>Pregunta ${i + 1} de ${qs.length}</span><span class="streak">${streak >= 2 ? `🔥 ${streak} seguidas` : ''}</span><span>Puntos: ${score}</span></div>
        <div class="q-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${qs.length}" aria-valuenow="${i}"><i style="width:${i / qs.length * 100}%"></i></div>
        <span class="q-kind" lang="es">${esc(q.kind)}</span><p class="q-text" lang="es">${text}</p>
        <div class="opts">${q.opts.map((o, k) => `<button type="button" class="opt" data-o="${esc(o)}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
        <div class="fb" aria-live="polite"></div><div class="q-next"></div>`;
      quiz.querySelectorAll('.opt').forEach(b => b.onclick = () => answer(b));
    };
    const answer = b => {
      if (answered) return; answered = true;
      const q = qs[i], ok = b.dataset.o === q.right;
      quiz.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (o.dataset.o === q.right) o.classList.add('right'); });
      if (ok) { score++; streak++; } else { b.classList.add('wrong'); streak = 0; errs.push(q); }
      const fb = quiz.querySelector('.fb');
      fb.className = 'fb show ' + (ok ? 'good' : 'bad');
      const full = q.text.includes('___') ? q.text.replace('___', q.right) : q.right;
      fb.innerHTML = `<b>${ok ? (streak >= 3 ? '¡Imparable! 🔥' : shuffle(['¡Correcto! 🎉', '¡Muy bien! ✨', '¡Eso es! 👏'])[0]) : 'Casi… 💪'}</b><br>${ok ? '' : `<span lang="es">Respuesta: <b style="font-size:16px">${esc(full)}</b></span><br>`}${esc(q.x)}`;
      const last = i === qs.length - 1;
      quiz.querySelector('.q-next').innerHTML = `<button type="button" class="btn" style="--c:var(--plum)">${last ? 'Ver resultado' : 'Siguiente →'}</button>`;
      const nx = quiz.querySelector('.q-next .btn'); nx.onclick = () => { if (last) result(); else { i++; show(); } }; nx.focus({preventScroll: true});
    };
    const result = () => {
      const n = qs.length, pct = Math.round(score / n * 100), best = store.get('quiz.' + cat); const rec = best == null || score > best;
      if (rec) store.set('quiz.' + cat, score);
      const msg = pct === 100 ? ['🏆', '¡Perfecto!'] : pct >= 80 ? ['🌟', '¡Excelente!'] : pct >= 60 ? ['👍', '¡Buen trabajo!'] : ['🌱', '¡Sigue practicando!'];
      quiz.innerHTML = `<div class="result"><div class="ring" style="--v:${pct}"><b>${score}/${n}</b></div><h3 class="g-title">${msg[0]} ${msg[1]}</h3>${rec && score > 0 ? '<p><b>¡Nuevo récord en este tema!</b></p>' : ''}
        ${errs.length ? `<div class="review"><b style="font-family:Fraunces,serif;font-size:19px">Para repasar</b>${errs.map(q => `<div><span lang="es">${esc(q.text.includes('___') ? q.text.replace('___', '[' + q.right + ']') : q.text + ' → ' + q.right)}</span><br><span style="color:var(--muted)">${esc(q.x)}</span></div>`).join('')}</div>` : '<p>No erraste ninguna. ¡Enhorabuena!</p>'}
        <div class="row"><button type="button" class="btn" style="--c:var(--plum)" data-again>Jugar otra vez</button><button type="button" class="btn ghost" style="--c:var(--plum)" data-menu>Cambiar de tema</button></div></div>`;
      if (pct >= 80) burst(quiz.closest('.panel'));
      quiz.querySelector('[data-again]').onclick = play; quiz.querySelector('[data-menu]').onclick = menu;
    };
    document.addEventListener('keydown', e => {
      if (quiz.closest('.panel').hidden || !quiz.querySelector('.opts') || e.target.matches('input,textarea')) return;
      const r = quiz.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      if (/^[1-4]$/.test(e.key) && !answered) { const b = quiz.querySelectorAll('.opt')[+e.key - 1]; if (b) answer(b); }
      else if (e.key === 'Enter' && answered && document.activeElement?.closest('.q-next') == null) quiz.querySelector('.q-next .btn')?.click();
    });
    menu();
  }
})();
