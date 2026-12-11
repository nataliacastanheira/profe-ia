/* PROFE.IA · Laboratório: termómetro, lectura guiada y grabadora segura, mi emocionario,
   define con tus palabras, un idioma muchas voces (CC BY-NC-SA 4.0).
   Nada do que o estudante escreve ou grava é enviado a servidor algum pelo site. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const DLE = w => `https://dle.rae.es/${encodeURIComponent(w.trim().toLowerCase())}`;
  const today = () => new Date().toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'});

  /* ---------- cartão em imagem (canvas 1080×1080) ---------- */
  const wrap = (ctx, text, maxW) => {
    const words = String(text).split(/\s+/), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  async function card({color = '#7A3E8E', kicker, emoji, title, sub, blocks = [], footer}) {
    await Promise.all(['900 80px Fraunces', 'italic 400 40px Fraunces', '700 30px "Source Sans"', '400 34px "Source Serif"'].map(f => document.fonts?.load(f).catch(() => {})));
    const S = 1080, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, color); g.addColorStop(1, '#1B1714'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.globalAlpha = .12; x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc((i * 137) % S, (i * 251) % S, 3, 0, 7); x.fill(); } x.globalAlpha = 1;
    x.fillStyle = '#FBF6EE'; rr(x, 60, 60, S - 120, S - 120, 40); x.fill();
    let y = 130; x.textBaseline = 'alphabetic';
    x.fillStyle = color; x.font = '700 28px "Source Sans", sans-serif'; x.fillText((kicker || '').toUpperCase().split('').join(String.fromCharCode(8202)), 110, y);
    if (emoji) { x.font = '120px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'right'; x.fillText(emoji, S - 110, 230); x.textAlign = 'left'; }
    y += 90; x.fillStyle = '#1B1714'; x.font = '900 82px Fraunces, Georgia, serif';
    for (const l of wrap(x, title, S - 360)) { x.fillText(l, 110, y); y += 88; }
    if (sub) { x.fillStyle = '#7A6F64'; x.font = 'italic 400 38px Fraunces, Georgia, serif'; for (const l of wrap(x, sub, S - 240)) { x.fillText(l, 110, y); y += 48; } }
    y += 16;
    for (const [label, text] of blocks) {
      if (!text) continue; if (y > S - 230) break;
      x.fillStyle = color; x.font = '700 26px "Source Sans", sans-serif'; x.fillText(label.toUpperCase(), 110, y + 10); y += 50;
      x.fillStyle = '#2A2420'; x.font = '400 34px "Source Serif", Georgia, serif';
      for (const l of wrap(x, text, S - 240).slice(0, 4)) { x.fillText(l, 110, y); y += 44; }
      y += 14;
    }
    x.fillStyle = '#7A6F64'; x.font = '700 24px "Source Sans", sans-serif'; x.fillText(footer || 'nataliacastanheira.github.io/profe-ia', 110, S - 105);
    x.fillStyle = '#C8462C'; x.font = '900 34px Fraunces, serif'; x.textAlign = 'right'; x.fillText('PROFE.IA', S - 110, S - 102); x.textAlign = 'left';
    return c;
  }
  const outButtons = (host, getCanvas, name, text) => {
    host.innerHTML = `<button type="button" class="btn" style="--c:var(--plum)" data-dl>⬇️ Baixar imagem</button>${navigator.share ? '<button type="button" class="btn ghost" style="--c:var(--plum)" data-sh>📤 Compartilhar</button>' : ''}<button type="button" class="btn ghost" style="--c:var(--ink)" data-cp>📋 Copiar texto</button>`;
    host.querySelector('[data-dl]').onclick = async () => { const c = await getCanvas(); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = name + '.png'; a.click(); };
    host.querySelector('[data-cp]').onclick = e => { navigator.clipboard?.writeText(text()); e.target.textContent = '✅ Copiado'; setTimeout(() => e.target.textContent = '📋 Copiar texto', 1600); };
    const sh = host.querySelector('[data-sh]'); if (sh) sh.onclick = async () => {
      const c = await getCanvas(); c.toBlob(async b => { const f = new File([b], name + '.png', {type: 'image/png'});
        try { if (navigator.canShare?.({files: [f]})) await navigator.share({files: [f], text: text()}); else await navigator.share({text: text()}); } catch (e) {} });
    };
  };

  /* =========================================================
     1. TERMÓMETRO DE EMOCIONES (llegada y salida)
     ========================================================= */
  const EMO = [['😊', 'alegre', 'alegre', '#E0A23A'], ['😌', 'tranquilo', 'tranquila', '#3BA776'], ['🤩', 'ilusionado', 'ilusionada', '#D94F7A'], ['💪', 'motivado', 'motivada', '#C8462C'],
    ['🤔', 'curioso', 'curiosa', '#1F6B7A'], ['🙏', 'agradecido', 'agradecida', '#56662A'], ['😎', 'orgulloso', 'orgullosa', '#9A6510'], ['😴', 'cansado', 'cansada', '#6B6F80'],
    ['😬', 'nervioso', 'nerviosa', '#B0482A'], ['😟', 'preocupado', 'preocupada', '#5B6170'], ['😵‍💫', 'agobiado', 'agobiada', '#6B3A8C'], ['😕', 'confundido', 'confundida', '#4F6A6E'],
    ['🥱', 'aburrido', 'aburrida', '#7A6F64'], ['😢', 'triste', 'triste', '#1F5E8C'], ['😠', 'enfadado', 'enfadada', '#A3262A'], ['😨', 'asustado', 'asustada', '#3F4A5A']];
  const tm = $('#termometro');
  if (tm) {
    const st = {g: 0, llegada: null, salida: null, m: 'llegada'};
    const form = e => e ? e[1 + st.g] : '';
    tm.innerHTML = `
      <div class="lab-grid">
        <div>
          <div class="seg" role="group" aria-label="Momento"><button type="button" data-m="llegada" aria-pressed="true">🚪 Al llegar</button><button type="button" data-m="salida" aria-pressed="false">👋 Al salir</button></div>
          <div class="seg" role="group" aria-label="Forma" style="margin-left:8px"><button type="button" data-g="0" aria-pressed="true">-o</button><button type="button" data-g="1" aria-pressed="false">-a</button></div>
          <p class="tm-q" lang="es">¿Cómo te sientes <b class="tm-when">al llegar a clase</b>?</p>
          <div class="emo-grid" lang="es">${EMO.map((e, i) => `<button type="button" class="emo" data-i="${i}" style="--c:${e[3]}"><span>${e[0]}</span><b>${e[1]}</b></button>`).join('')}</div>
          <label class="fld" lang="es"><span>¿Con qué intensidad? <b class="tm-n">3</b>/5</span><input type="range" min="1" max="5" value="3" class="tm-r"></label>
          <label class="fld" lang="es"><span>Me siento así porque… <small>(opcional, sin datos personales)</small></span><input type="text" maxlength="90" class="tm-why" placeholder="hoy tengo examen de mates"></label>
          <label class="fld"><span>Apodo <small>(opcional)</small></span><input type="text" maxlength="24" class="tm-nick" placeholder="Ej.: Lu"></label>
        </div>
        <div><div class="preview tm-prev" aria-live="polite"></div><div class="row out"></div>
          <p class="small">O cartão é criado no seu aparelho. Você decide se quer postar no mural do Classroom ou no grupo da turma.</p></div>
      </div>`;
    const render = () => {
      tm.querySelector('.tm-when').textContent = st.m === 'llegada' ? 'al llegar a clase' : 'al salir de clase';
      tm.querySelectorAll('.emo').forEach(b => { b.querySelector('b').textContent = form(EMO[b.dataset.i]); b.classList.toggle('on', st[st.m]?.i === +b.dataset.i); });
      tm.querySelector('.tm-n').textContent = tm.querySelector('.tm-r').value;
      const L = st.llegada, S = st.salida, bar = n => '▮'.repeat(n) + '▯'.repeat(5 - n);
      tm.querySelector('.tm-prev').innerHTML = !L && !S ? '<p class="small" lang="es">Elige una emoción para crear tu cartón.</p>' : `
        <div class="tcard" lang="es"><span class="k">Termómetro de emociones · ${today()}</span>
        ${L ? `<div class="trow"><span class="te">${EMO[L.i][0]}</span><div><small>Al llegar</small><b>${esc(form(EMO[L.i]))}</b><i>${bar(L.n)}</i>${L.why ? `<q>${esc(L.why)}</q>` : ''}</div></div>` : ''}
        ${L && S ? '<div class="tarrow">↓</div>' : ''}
        ${S ? `<div class="trow"><span class="te">${EMO[S.i][0]}</span><div><small>Al salir</small><b>${esc(form(EMO[S.i]))}</b><i>${bar(S.n)}</i>${S.why ? `<q>${esc(S.why)}</q>` : ''}</div></div>` : ''}
        ${tm.querySelector('.tm-nick').value ? `<span class="who">— ${esc(tm.querySelector('.tm-nick').value)}</span>` : ''}</div>`;
    };
    const text = () => { const L = st.llegada, S = st.salida, f = (p, e) => e ? `${p}: me siento ${form(EMO[e.i])} (${e.n}/5)${e.why ? ', porque ' + e.why : ''}.` : ''; return ['🌡️ Termómetro de emociones', f('Al llegar', L), f('Al salir', S), tm.querySelector('.tm-nick').value ? '— ' + tm.querySelector('.tm-nick').value : ''].filter(Boolean).join('\n'); };
    const canvas = () => { const L = st.llegada, S = st.salida, m = S || L;
      return card({color: EMO[m.i][3], kicker: 'Termómetro de emociones · ' + today(), emoji: (L ? EMO[L.i][0] : '') + (L && S ? '→' : '') + (S ? EMO[S.i][0] : ''),
        title: L && S ? `${form(EMO[L.i])} → ${form(EMO[S.i])}` : 'Me siento ' + form(EMO[m.i]), sub: tm.querySelector('.tm-nick').value ? '— ' + tm.querySelector('.tm-nick').value : '',
        blocks: [L && ['Al llegar · ' + L.n + '/5', L.why ? 'Porque ' + L.why : form(EMO[L.i])], S && ['Al salir · ' + S.n + '/5', S.why ? 'Porque ' + S.why : form(EMO[S.i])]].filter(Boolean)}); };
    outButtons(tm.querySelector('.out'), canvas, 'termometro', text);
    tm.querySelector('.out').hidden = true;
    const sync = () => { const cur = st[st.m]; if (cur) { cur.n = +tm.querySelector('.tm-r').value; cur.why = tm.querySelector('.tm-why').value.trim(); } tm.querySelector('.out').hidden = !(st.llegada || st.salida); render(); };
    tm.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.m = b.dataset.m; tm.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); const cur = st[st.m]; tm.querySelector('.tm-r').value = cur?.n || 3; tm.querySelector('.tm-why').value = cur?.why || ''; render(); });
    tm.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { st.g = +b.dataset.g; tm.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
    tm.querySelectorAll('.emo').forEach(b => b.onclick = () => { st[st.m] = {i: +b.dataset.i, n: +tm.querySelector('.tm-r').value, why: tm.querySelector('.tm-why').value.trim()}; sync(); });
    tm.querySelectorAll('input').forEach(i => i.addEventListener('input', sync));
    render();
  }

  /* =========================================================
     2. LECTURA GUIADA Y GRABADORA SEGURA (com termo de consentimento)
     ========================================================= */
  const TEXTOS = [
    ['Trabalenguas de las emociones', 'Tres tristes tigres tenían tanta tristeza que tocaron un tambor para tener tranquilidad.'],
    ['Me presento', 'Hola, me llamo… Hoy me siento un poco nervioso, pero también tengo ilusión. Me gusta aprender español porque puedo conocer otras culturas.'],
    ['Un día de nervios', 'Antes del examen tenía mucho miedo. Respiré hondo, conté hasta diez y empecé a escribir. Al final, sentí un gran alivio.'],
    ['Lo que echo de menos', 'Echo de menos a mi abuela. Cuando pienso en ella, siento nostalgia y cariño. Su comida tenía el sabor de mi infancia.'],
    ['Pronunciación: la jota y la erre', 'Jorge y Rosa juegan en el jardín. El perro corre rápido alrededor del árbol rojo.'],
  ];
  const gr = $('#grabadora');
  if (gr) {
    let consent = null, rec = null, chunks = [], takes = [], stream = null, textoI = 0;
    const gate = () => {
      gr.innerHTML = `
        <div class="consent">
          <h4>📝 Termo de consentimento para gravação de voz</h4>
          <div class="consent-text"><p>Nesta atividade, você vai gravar a sua própria voz lendo em espanhol. Antes, leia com atenção:</p>
            <ul><li>A gravação acontece <b>somente neste aparelho</b>, dentro do navegador. O site PROFE.IA <b>não envia, não guarda e não recebe</b> nenhum áudio nem os dados deste termo.</li>
            <li>Os áudios somem quando você fecha ou recarrega a página, a não ser que você mesmo(a) baixe algum.</li>
            <li>Se baixar e compartilhar um áudio, por exemplo no Classroom, isso é uma decisão sua (ou do responsável), de acordo com as regras da escola.</li>
            <li>O navegador vai pedir permissão para usar o microfone. Você pode negar a qualquer momento.</li>
            <li>A <b>pista de pronúncia</b> é opcional e pede um consentimento à parte, porque usa o serviço de voz do navegador.</li></ul></div>
          <fieldset class="fld"><legend>Quem está gravando tem 18 anos ou mais?</legend>
            <label class="radio"><input type="radio" name="age" value="adult"> Sim, tenho 18 anos ou mais</label>
            <label class="radio"><input type="radio" name="age" value="minor"> Não, tenho menos de 18 anos</label></fieldset>
          <div class="c-adult" hidden><label class="fld"><span>Seu nome</span><input type="text" class="c-name" autocomplete="off"></label>
            <label class="check"><input type="checkbox" class="c-ok"> Li o termo e concordo em gravar a minha voz nas condições acima.</label></div>
          <div class="c-minor" hidden><p class="small">Para menores de 18 anos, o consentimento deve ser dado pelo <b>professor(a) responsável pela atividade</b> ou por <b>mãe, pai ou responsável legal</b>, que preenche os dados abaixo.</p>
            <label class="fld"><span>Nome do(a) estudante</span><input type="text" class="c-student" autocomplete="off"></label>
            <label class="fld"><span>Nome de quem autoriza</span><input type="text" class="c-resp" autocomplete="off"></label>
            <label class="fld"><span>Quem autoriza é</span><select class="c-role"><option value="">Selecione…</option><option>Professor(a) responsável pela atividade</option><option>Mãe</option><option>Pai</option><option>Responsável legal</option></select></label>
            <label class="fld"><span>Escola ou turma <small>(opcional)</small></span><input type="text" class="c-school" autocomplete="off"></label>
            <label class="check"><input type="checkbox" class="c-ok2"> Declaro que li o termo e autorizo o(a) estudante a gravar a própria voz nesta atividade, nas condições acima.</label></div>
          <p class="c-err" role="alert"></p>
          <div class="row" style="justify-content:flex-start"><button type="button" class="btn" style="--c:var(--plum)" data-ok>Continuar</button></div>
        </div>`;
      gr.querySelectorAll('[name=age]').forEach(r => r.onchange = () => { gr.querySelector('.c-adult').hidden = r.value !== 'adult' || !r.checked; gr.querySelector('.c-minor').hidden = r.value !== 'minor' || !r.checked; });
      gr.querySelector('[data-ok]').onclick = () => {
        const age = gr.querySelector('[name=age]:checked')?.value, err = gr.querySelector('.c-err'), v = s => gr.querySelector(s).value.trim();
        if (!age) return err.textContent = 'Indique se quem grava tem 18 anos ou mais.';
        if (age === 'adult') { if (!v('.c-name') || !gr.querySelector('.c-ok').checked) return err.textContent = 'Preencha o seu nome e marque a concordância.'; consent = {age, name: v('.c-name')}; }
        else { if (!v('.c-student') || !v('.c-resp') || !v('.c-role') || !gr.querySelector('.c-ok2').checked) return err.textContent = 'Preencha o nome do(a) estudante, de quem autoriza, a função e marque a autorização.'; consent = {age, student: v('.c-student'), resp: v('.c-resp'), role: v('.c-role'), school: v('.c-school')}; }
        consent.when = new Date().toLocaleString('pt-BR'); studio();
      };
    };
    const receipt = () => {
      const c = consent, t = ['TERMO DE CONSENTIMENTO PARA GRAVAÇÃO DE VOZ — PROFE.IA', '', `Data e hora: ${c.when}`,
        c.age === 'adult' ? `Participante (18+): ${c.name}` : `Estudante (menor de 18 anos): ${c.student}\nAutorizado por: ${c.resp} (${c.role})${c.school ? '\nEscola/turma: ' + c.school : ''}`, '',
        'Condições: a gravação ocorre somente no aparelho do estudante; o site não envia, não guarda e não recebe áudios nem os dados deste termo. O compartilhamento de áudios baixados é decisão do estudante ou do responsável, conforme as regras da escola.'].join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], {type: 'text/plain'})); a.download = 'termo-gravacao-profeia.txt'; a.click();
    };
    const words = t => t.split(/\s+/).filter(Boolean);
    const norm = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ]/g, '');
    const studio = () => {
      const T = TEXTOS[textoI][1];
      gr.innerHTML = `
        <div class="c-badge">✅ Consentimento registrado neste aparelho ${consent.age === 'minor' ? `(autorizado por ${esc(consent.resp)})` : ''} · <button type="button" class="link" data-rc>baixar comprovante</button> · <button type="button" class="link" data-rev>revogar</button></div>
        <label class="fld"><span>Texto para ler</span><select class="gr-sel">${TEXTOS.map((t, i) => `<option value="${i}" ${i === textoI ? 'selected' : ''}>${esc(t[0])}</option>`).join('')}</select></label>
        <p class="read" lang="es">${words(T).map((w, i) => `<span data-w="${i}">${esc(w)}</span>`).join(' ')}</p>
        <div class="row" style="justify-content:flex-start">
          <button type="button" class="btn ghost" style="--c:var(--teal)" data-model>🔊 Escuchar modelo <small>(voz sintética)</small></button>
          <button type="button" class="btn" style="--c:var(--accent)" data-rec>⏺️ Grabar</button>
          <button type="button" class="btn alt" data-stop disabled>⏹️ Parar</button></div>
        <label class="check pista"><input type="checkbox" class="gr-hint"> <span><b>Pista de pronúncia (opcional, beta).</b> Ao marcar, o reconhecimento de voz do navegador (Google no Chrome, Apple no Safari) recebe o áudio para transcrever e o site marca as palavras que ele não reconheceu. É só uma pista, não uma correção. ${consent.age === 'minor' ? 'Para menores, marque apenas com a autorização de quem assinou o termo.' : ''}</span></label>
        <div class="hint-out" aria-live="polite"></div>
        <h4 class="sum-h" style="color:var(--ink)">Seus intentos</h4><div class="takes"><p class="small">Grave quantas vezes quiser. Nada sai do seu aparelho.</p></div>`;
      gr.querySelector('[data-rc]').onclick = receipt;
      gr.querySelector('[data-rev]').onclick = () => { takes.forEach(t => URL.revokeObjectURL(t.url)); takes = []; consent = null; stream?.getTracks().forEach(t => t.stop()); stream = null; gate(); };
      gr.querySelector('.gr-sel').onchange = e => { textoI = +e.target.value; studio(); };
      gr.querySelector('[data-model]').onclick = () => model(T);
      gr.querySelector('[data-rec]').onclick = start; gr.querySelector('[data-stop]').onclick = stop;
      drawTakes();
    };
    const model = T => {
      if (!('speechSynthesis' in window)) return; speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(T); u.lang = 'es-ES'; u.rate = .85; const v = speechSynthesis.getVoices().find(v => /^es/i.test(v.lang)); if (v) u.voice = v;
      const spans = [...gr.querySelectorAll('.read span')], starts = []; let p = 0; words(T).forEach(w => { p = T.indexOf(w, p); starts.push(p); p += w.length; });
      u.onboundary = e => { const i = starts.findLastIndex(s => s <= e.charIndex); spans.forEach((s, k) => s.classList.toggle('now', k === i)); };
      u.onend = () => spans.forEach(s => s.classList.remove('now')); speechSynthesis.speak(u);
    };
    let recog = null, heard = '';
    const start = async () => {
      try { stream = stream || await navigator.mediaDevices.getUserMedia({audio: true}); } catch (e) { gr.querySelector('.takes').insertAdjacentHTML('afterbegin', '<p class="c-err">Não foi possível usar o microfone. Verifique a permissão do navegador.</p>'); return; }
      chunks = []; rec = new MediaRecorder(stream); rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => { const b = new Blob(chunks, {type: rec.mimeType || 'audio/webm'}); takes.push({url: URL.createObjectURL(b), ext: (rec.mimeType || '').includes('mp4') ? 'm4a' : 'webm', t: new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})}); drawTakes(); };
      rec.start(); gr.querySelector('[data-rec]').disabled = true; gr.querySelector('[data-stop]').disabled = false; gr.querySelector('[data-rec]').classList.add('live');
      heard = ''; gr.querySelector('.hint-out').innerHTML = ''; gr.querySelectorAll('.read span').forEach(s => s.classList.remove('ok', 'miss'));
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (gr.querySelector('.gr-hint').checked) {
        if (!SR) gr.querySelector('.hint-out').innerHTML = '<p class="small">Este navegador não oferece reconhecimento de voz. Use o Chrome ou o Safari para a pista de pronúncia.</p>';
        else { recog = new SR(); recog.lang = 'es-ES'; recog.continuous = true; recog.interimResults = false; recog.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) heard += ' ' + e.results[i][0].transcript; }; try { recog.start(); } catch (e) {} }
      }
    };
    const stop = () => {
      rec?.state === 'recording' && rec.stop(); gr.querySelector('[data-rec]').disabled = false; gr.querySelector('[data-stop]').disabled = true; gr.querySelector('[data-rec]').classList.remove('live');
      if (recog) { recog.onend = compare; try { recog.stop(); } catch (e) { compare(); } recog = null; }
    };
    const compare = () => {
      const target = words(TEXTOS[textoI][1]).map(norm), got = words(heard).map(norm).filter(Boolean);
      // alinhamento simples (subsequência comum mais longa)
      const n = target.length, m = got.length, L = Array.from({length: n + 1}, () => Array(m + 1).fill(0));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = target[i] === got[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      const ok = new Set(); for (let i = 0, j = 0; i < n && j < m;) { if (target[i] === got[j]) { ok.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
      const spans = [...gr.querySelectorAll('.read span')]; spans.forEach((s, i) => { if (!target[i]) return; s.classList.toggle('ok', ok.has(i)); s.classList.toggle('miss', !ok.has(i)); });
      const miss = spans.filter(s => s.classList.contains('miss')).map(s => s.textContent.replace(/[^\p{L}]/gu, ''));
      gr.querySelector('.hint-out').innerHTML = !heard.trim() ? '<p class="small">O reconhecimento não captou a fala. Tente falar um pouco mais perto do microfone.</p>' :
        `<p><b>${ok.size} de ${target.filter(Boolean).length}</b> palavras reconhecidas. ${miss.length ? `Vale treinar: <span lang="es">${[...new Set(miss)].map(w => `<b>${esc(w)}</b>`).join(', ')}</span>. Ouça o modelo e tente de novo.` : '¡Muy bien! 🎉'}</p><p class="small">Lembre: o reconhecimento automático também erra, principalmente com sotaques. Use como pista, não como nota.</p>`;
    };
    const drawTakes = () => {
      const h = gr.querySelector('.takes'); if (!h) return;
      h.innerHTML = takes.length ? takes.map((t, i) => `<div class="take"><b>Intento ${i + 1}</b> <small>${t.t}</small><audio controls src="${t.url}"></audio><a class="btn ghost" style="--c:var(--plum);padding:6px 12px" href="${t.url}" download="intento-${i + 1}.${t.ext}">⬇️</a><button type="button" class="btn ghost" style="--c:var(--accent);padding:6px 12px" data-del="${i}" aria-label="Apagar intento ${i + 1}">🗑️</button></div>`).reverse().join('') : '<p class="small">Grave quantas vezes quiser. Nada sai do seu aparelho.</p>';
      h.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { URL.revokeObjectURL(takes[+b.dataset.del].url); takes.splice(+b.dataset.del, 1); drawTakes(); });
    };
    gate();
  }

  /* =========================================================
     3. MI EMOCIONARIO (verbete em cartão)
     ========================================================= */
  const em = $('#emocionario');
  if (em) {
    const COLS = ['#7A3E8E', '#C8462C', '#1F6B7A', '#2E7356', '#D94F7A', '#9A6510', '#1F5E8C'];
    const EMOJIS = ['😊', '😢', '😨', '😠', '😳', '🥰', '😌', '😬', '🤩', '🥱', '😮‍💨', '💛', '🌧️', '🔥', '🌱', '🫶'];
    em.innerHTML = `
      <div class="lab-grid"><div lang="es">
        <label class="fld"><span>Palabra (emoción)</span><input class="e-w" maxlength="30" placeholder="añoranza"></label>
        <label class="fld"><span>Clase de palabra</span><select class="e-c"><option>sustantivo femenino</option><option>sustantivo masculino</option><option>adjetivo</option><option>verbo</option><option>expresión</option></select></label>
        <label class="fld"><span>Mi definición, con mis palabras</span><textarea class="e-d" maxlength="200" rows="3" placeholder="Tristeza dulce que sientes cuando…"></textarea></label>
        <label class="fld"><span>Un ejemplo de uso</span><input class="e-x" maxlength="120" placeholder="Siento añoranza de la casa de mi abuela."></label>
        <label class="fld"><span>En portugués <small>(equivalente o traducción)</small></span><input class="e-p" maxlength="60" placeholder="saudade" lang="pt-BR"></label>
        <label class="fld"><span>¡Cuidado con…! <small>(falso amigo, variante regional; opcional)</small></span><input class="e-f" maxlength="90" placeholder="En Argentina también se dice…"></label>
        <div class="fld"><span>Dibujo</span><div class="picks e-emo">${EMOJIS.map((x, i) => `<button type="button" data-v="${x}" aria-pressed="${!i}">${x}</button>`).join('')}</div></div>
        <div class="fld"><span>Color</span><div class="picks e-col">${COLS.map((c, i) => `<button type="button" data-v="${c}" style="background:${c}" aria-label="Color ${i + 1}" aria-pressed="${!i}"></button>`).join('')}</div></div>
        <label class="fld"><span>Autor/a <small>(apodo, opcional)</small></span><input class="e-a" maxlength="24"></label>
      </div><div><div class="preview e-prev" aria-live="polite"></div><div class="row out"></div>
        <p class="small">Compare a sua definição com a do <a class="e-rae" href="https://dle.rae.es/" target="_blank" rel="noopener">dicionário da RAE ↗</a>. Depois, poste o cartão no mural do Classroom para montar o emocionario da turma.</p></div></div>`;
    const v = s => em.querySelector(s).value.trim(), pick = s => em.querySelector(s + ' [aria-pressed=true]').dataset.v;
    const render = () => {
      const w = v('.e-w') || 'palabra'; em.querySelector('.e-rae').href = DLE(w);
      em.querySelector('.e-prev').innerHTML = `<div class="ecard" style="--c:${pick('.e-col')}" lang="es"><span class="k">Mi emocionario</span><span class="em">${pick('.e-emo')}</span><h4>${esc(w)}</h4><i>${esc(v('.e-c'))}</i>
        ${v('.e-d') ? `<p>${esc(v('.e-d'))}</p>` : '<p class="small">Escribe tu definición…</p>'}${v('.e-x') ? `<p class="ex">«${esc(v('.e-x'))}»</p>` : ''}
        ${v('.e-p') ? `<p><b>PT:</b> <span lang="pt-BR">${esc(v('.e-p'))}</span></p>` : ''}${v('.e-f') ? `<p class="warn">⚠️ ${esc(v('.e-f'))}</p>` : ''}${v('.e-a') ? `<span class="who">— ${esc(v('.e-a'))}</span>` : ''}</div>`;
    };
    em.querySelectorAll('.picks').forEach(p => p.querySelectorAll('button').forEach(b => b.onclick = () => { p.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); }));
    em.querySelectorAll('input,textarea,select').forEach(i => i.addEventListener('input', render));
    outButtons(em.querySelector('.out'), () => card({color: pick('.e-col'), kicker: 'Mi emocionario', emoji: pick('.e-emo'), title: v('.e-w') || 'palabra', sub: v('.e-c') + (v('.e-a') ? ' · ' + v('.e-a') : ''),
      blocks: [['Definición', v('.e-d')], ['Ejemplo', v('.e-x') && '«' + v('.e-x') + '»'], ['En portugués', v('.e-p')], ['¡Cuidado!', v('.e-f')]]}), 'emocionario-' + (v('.e-w') || 'palabra'),
      () => `📖 Mi emocionario: ${v('.e-w')} (${v('.e-c')})\n${v('.e-d')}\nEjemplo: ${v('.e-x')}\nPT: ${v('.e-p')}${v('.e-f') ? '\n¡Cuidado! ' + v('.e-f') : ''}`);
    render();
  }

  /* =========================================================
     4. DEFINE CON TUS PALABRAS: eu × RAE × IA
     ========================================================= */
  const df = $('#define');
  if (df) {
    const SUG = ['añoranza', 'vergüenza', 'alivio', 'ternura', 'agobio', 'ilusión', 'rencor', 'orgullo', 'desasosiego', 'nostalgia', 'celos', 'asombro'];
    df.innerHTML = `
      <ol class="steps-ui" lang="es">
        <li><b>Elige una palabra</b><div class="row" style="justify-content:flex-start"><input class="d-w fld-in" maxlength="30" placeholder="añoranza"><button type="button" class="btn ghost" style="--c:var(--plum)" data-r>🎲 Sorpréndeme</button></div></li>
        <li><b>Defínela con tus palabras</b> <small>(sin buscar nada antes)</small><textarea class="d-me fld-in" rows="3" maxlength="300" placeholder="Para mí, esta palabra es…"></textarea></li>
        <li><b>Consulta la RAE</b> y copia o resume la primera acepción. <a class="btn ghost d-rae" style="--c:#9B1C2E;padding:6px 12px" href="https://dle.rae.es/" target="_blank" rel="noopener">Abrir en la RAE ↗</a><textarea class="d-rae-t fld-in" rows="3" maxlength="400" placeholder="Definición de la RAE…"></textarea></li>
        <li><b>Pregunta a una IA</b> (Gemini, por ejemplo) con este prompt y pega la respuesta:
          <div class="prompt-box"><pre class="d-prompt"></pre><button type="button" class="copy" data-cp>Copiar</button></div>
          <textarea class="d-ia fld-in" rows="3" maxlength="500" placeholder="Respuesta de la IA…"></textarea><input class="d-ia-n fld-in" maxlength="30" placeholder="¿Qué IA usaste? (Gemini, ChatGPT…)"></li>
        <li><b>Compara</b><div class="cmp"></div></li>
      </ol>
      <div class="reflex" lang="es"><h4>Para pensar (y conversar con la clase)</h4><ol>
        <li>¿Qué idea aparece en las tres definiciones?</li><li>¿Qué tiene tu definición que la RAE y la IA no tienen (una experiencia, un ejemplo, un sentimiento)?</li>
        <li>¿La IA dijo algo que no está en la RAE? ¿Es correcto? ¿Cómo lo puedes comprobar?</li><li>¿Cuál de las tres entenderían mejor tus compañeros? ¿Por qué?</li><li>¿Cómo traducirías la palabra al portugués? ¿Hay una palabra exacta o necesitas una explicación?</li></ol>
        <label class="fld"><span>Mi conclusión</span><textarea class="d-con fld-in" rows="2" maxlength="300"></textarea></label></div>
      <div class="row out"></div>`;
    const v = s => df.querySelector(s).value.trim();
    const render = () => {
      const w = v('.d-w') || 'añoranza';
      df.querySelector('.d-rae').href = DLE(w);
      df.querySelector('.d-prompt').textContent = `Eres un diccionario para estudiantes de español de 16 años (nivel A2-B1). Define la palabra «${w}» en una o dos frases sencillas y da un ejemplo de uso. No uses la palabra en la definición. Después, dime si su significado cambia en algún país hispanohablante.`;
      df.querySelector('.cmp').innerHTML = `<div class="cmp3"><div><span>✍️ Yo</span><p>${esc(v('.d-me')) || '<i>…</i>'}</p></div><div><span>📖 RAE</span><p>${esc(v('.d-rae-t')) || '<i>…</i>'}</p></div><div><span>🤖 ${esc(v('.d-ia-n') || 'IA')}</span><p>${esc(v('.d-ia')) || '<i>…</i>'}</p></div></div>`;
    };
    df.querySelector('[data-r]').onclick = () => { df.querySelector('.d-w').value = SUG[Math.random() * SUG.length | 0]; render(); };
    df.querySelector('[data-cp]').onclick = e => { navigator.clipboard?.writeText(df.querySelector('.d-prompt').textContent); e.target.textContent = 'Copiado!'; setTimeout(() => e.target.textContent = 'Copiar', 1500); };
    df.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', render));
    outButtons(df.querySelector('.out'), () => card({color: '#9B1C2E', kicker: 'Define con tus palabras', emoji: '🔍', title: v('.d-w') || 'palabra', sub: 'yo · RAE · ' + (v('.d-ia-n') || 'IA'),
      blocks: [['Mi definición', v('.d-me')], ['RAE', v('.d-rae-t')], [v('.d-ia-n') || 'IA', v('.d-ia')], ['Mi conclusión', v('.d-con')]]}), 'define-' + (v('.d-w') || 'palabra'),
      () => `🔍 Define con tus palabras: ${v('.d-w')}\n✍️ Yo: ${v('.d-me')}\n📖 RAE: ${v('.d-rae-t')}\n🤖 ${v('.d-ia-n') || 'IA'}: ${v('.d-ia')}\n💡 Conclusión: ${v('.d-con')}`);
    render();
  }

  /* =========================================================
     5. UN IDIOMA, MUCHAS VOCES (áudios por país)
     ========================================================= */
  const vz = $('#voces');
  if (vz && window.VOCES) {
    const V = window.VOCES;
    vz.innerHTML = `<div class="voz-tabs" role="tablist" lang="es">${V.map((p, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${!i}">${esc(p.pais)}</button>`).join('')}</div><div class="voz-body"></div>`;
    const show = async i => {
      const p = V[i]; vz.querySelectorAll('.voz-tabs button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
      const src = `assets/audio/${p.id}.mp3`; let has = false; try { has = (await fetch(src, {method: 'HEAD'})).ok; } catch (e) {}
      vz.querySelector('.voz-body').innerHTML = `
        <div class="voz-head"><div><span class="eyebrow">${esc(p.ciudad)} · ${esc(p.pais)}</span><h3 lang="es">${esc(p.nome)} nos cuenta…</h3></div>
          ${has ? `<audio controls preload="none" src="${src}"></audio>` : `<button type="button" class="btn" style="--c:var(--teal)" data-tts>🔊 Escuchar <small>(voz provisória do navegador)</small></button>`}</div>
        <p class="ai-tag">🤖 ${has ? `Voz sintética gerada por IA (vozes neurais Microsoft via SpeechGen, variante ${esc(p.loc)}). Não é uma pessoa nativa: o sotaque é uma aproximação.` : 'Áudio da variante em preparação. Por enquanto, a voz é a do seu navegador e pode não ter o sotaque deste país.'}</p>
        <details class="tr"><summary>Ver transcripción</summary><p lang="es">${esc(p.texto)}</p></details>
        <div class="glosa" lang="es">${p.glosa.map(([a, b]) => `<span><b>${esc(a)}</b> = <span lang="pt-BR">${esc(b)}</span></span>`).join('')}</div>
        <div class="vq" lang="es">${p.q.map((q, k) => `<div class="vqi"><p><b>${k + 1}.</b> ${esc(q[0])}</p><div class="row" style="justify-content:flex-start">${[...q[1]].sort(() => Math.random() - .5).map(o => `<button type="button" class="opt sm" data-ok="${o === q[1][0]}">${esc(o)}</button>`).join('')}</div><p class="fbk" hidden>${esc(q[2])}</p></div>`).join('')}</div>`;
      const tts = vz.querySelector('[data-tts]'); if (tts) tts.onclick = () => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(p.texto); u.lang = p.loc; u.rate = .95; const vs = speechSynthesis.getVoices(); u.voice = vs.find(v => v.lang.replace('_', '-') === p.loc) || vs.find(v => /^es/i.test(v.lang)) || null; speechSynthesis.speak(u); };
      vz.querySelectorAll('.vqi').forEach(b => b.querySelectorAll('.opt').forEach(o => o.onclick = () => { b.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.ok === 'true') x.classList.add('right'); }); if (o.dataset.ok !== 'true') o.classList.add('wrong'); b.querySelector('.fbk').hidden = false; }));
    };
    vz.querySelectorAll('.voz-tabs button').forEach(b => b.onclick = () => show(+b.dataset.i));
    show(0);
  }
})();
