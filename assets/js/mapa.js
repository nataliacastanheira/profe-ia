/* PROFE.IA · Mapa de las emociones: variação lexical no mundo hispânico (CC BY-NC-SA 4.0).
   Usos coloquiais frequentes, não exclusivos: confira no DLE e no Diccionario de americanismos (ASALE). */
(() => {
  const host = document.getElementById('mapa'); if (!host || !window.MAPA_GEO) return;
  const G = window.MAPA_GEO;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const N = {es: 'España', mx: 'México', gt: 'Guatemala', hn: 'Honduras', sv: 'El Salvador', ni: 'Nicaragua', cr: 'Costa Rica', pa: 'Panamá', cu: 'Cuba', do: 'República Dominicana', pr: 'Puerto Rico', ve: 'Venezuela', co: 'Colombia', ec: 'Ecuador', pe: 'Perú', bo: 'Bolivia', cl: 'Chile', ar: 'Argentina', uy: 'Uruguay', py: 'Paraguay', gq: 'Guinea Ecuatorial'};
  const ALL = Object.keys(N);
  // conceito → [forma, países, nota]
  const C = {
    verguenza: {t: 'Vergüenza', q: '¿Cómo se dice «que vergonha!»?', v: [
      ['¡Qué corte! / me da corte', ['es'], 'Coloquial en España. También se dice «me da vergüenza».'],
      ['me da pena', ['mx', 'gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'co', 've'], 'En México, Centroamérica, Colombia y Venezuela, «pena» es sobre todo vergüenza.'],
      ['¡Qué palta!', ['pe'], 'Palta = aguacate. En Perú, «sentir palta» es sentir vergüenza.'],
      ['¡Qué plancha!', ['cl'], 'En Chile, «una plancha» es una situación vergonzosa.'],
      ['¡Qué papelón!', ['ar', 'uy'], 'En el Río de la Plata, «papelón» es un momento ridículo.'],
      ['me da vergüenza', ['cu', 'do', 'pr', 'ec', 'bo', 'py', 'gq'], 'La forma general, entendida en todo el mundo hispánico.']]},
    enojo: {t: 'Enojado', q: '¿Cómo se dice «estou bravo / zangado»?', v: [
      ['enfadado / cabreado', ['es'], '«Enfadado» es general en España; «cabreado» es coloquial.'],
      ['enojado', ['mx', 'gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'ec', 'bo', 'py', 'ar', 'uy'], 'La forma más común en gran parte de América.'],
      ['enfadado / enojado', ['gq'], 'Las formas generales; ambas se entienden en todo el mundo hispánico.'],
      ['bravo / brava', ['cu', 'do', 'pr', 'co', 've'], 'En el Caribe, Colombia y Venezuela, «estar bravo» es estar enojado. En portugués, «bravo» también.'],
      ['asado', ['pe'], 'Coloquial en Perú: «estoy asado» = estoy molesto.'],
      ['choreado', ['cl'], 'Coloquial en Chile: harto, molesto.']]},
    genial: {t: '¡Genial!', q: '¿Cómo se dice «que legal!»?', v: [
      ['¡Qué guay! / ¡Mola!', ['es'], 'Coloquial en España. «Me mola» = me gusta.'],
      ['¡Qué padre! / ¡Qué chido!', ['mx'], 'Coloquial en México.'],
      ['¡Qué chilero!', ['gt'], 'Coloquial en Guatemala.'],
      ['¡Qué chivo!', ['sv'], 'Coloquial en El Salvador.'],
      ['¡Tuanis! / ¡Pura vida!', ['cr'], '«Pura vida» es casi un lema nacional en Costa Rica.'],
      ['¡Qué chévere!', ['cu', 'do', 'pr', 've', 'co', 'pa', 'ec'], 'Muy extendido en el Caribe y en el norte de Sudamérica.'],
      ['¡Qué bacán!', ['pe', 'cl'], 'Coloquial en Perú y Chile (también en Colombia).'],
      ['¡Qué copado! / ¡Bárbaro!', ['ar', 'uy'], 'Coloquial en el Río de la Plata.'],
      ['¡Qué genial!', ['hn', 'ni', 'bo', 'py', 'gq'], 'La forma general.']]},
    aburrido: {t: 'Aburrido', q: '¿Cómo se dice «que chato / que tédio»?', v: [
      ['¡Qué fome!', ['cl'], 'En Chile, «fome» = aburrido, sin gracia.'],
      ['embolado', ['ar', 'uy'], 'En el Río de la Plata, «estar embolado» = estar aburrido.'],
      ['¡Qué ladilla!', ['ve'], 'Coloquial en Venezuela: algo aburrido o fastidioso.'],
      ['¡Qué rollo!', ['es'], 'Coloquial en España: algo pesado o aburrido.'],
      ['aburrido', ['mx', 'gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'cu', 'do', 'pr', 'co', 'ec', 'pe', 'bo', 'py', 'gq'], 'La forma general. ¡Ojo! En Colombia, «estar aburrido» también puede ser estar triste.']]},
    triste: {t: 'Triste', q: '¿Cómo se dice «estou pra baixo»?', v: [
      ['agüitado', ['mx'], 'Coloquial en México: triste, desanimado.'],
      ['de bajón / ¡qué bajón!', ['es', 'ar', 'uy'], 'Coloquial en España y en el Río de la Plata.'],
      ['con tusa / aburrido', ['co'], 'En Colombia, «tusa» es la tristeza por un desamor.'],
      ['triste / desanimado', ['gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'cu', 'do', 'pr', 've', 'ec', 'pe', 'bo', 'cl', 'py', 'gq'], 'La forma general.']]},
    ilusion: {t: 'Entusiasmado', q: '¿Cómo se dice «estou empolgado»?', v: [
      ['ilusionado / ¡qué ilusión!', ['es'], 'Muy común en España: alegría por algo que va a pasar.'],
      ['embullado', ['cu', 'pr', 've'], '«Embullarse» = animarse, entusiasmarse (Caribe).'],
      ['emocionado / entusiasmado', ['mx', 'gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'do', 'co', 'ec', 'pe', 'bo', 'cl', 'ar', 'uy', 'py', 'gq'], 'Las formas generales. «Ilusionado» también se entiende en toda América.']]},
    pena: {t: '«Pena»', q: '¿Qué significa «¡qué pena!»?', v: [
      ['tristeza, lástima', ['es', 'cu', 'do', 'pr', 'ec', 'pe', 'bo', 'cl', 'ar', 'uy', 'py', 'gq'], '«¡Qué pena!» = que pena, que triste.'],
      ['vergüenza (y también lástima)', ['mx', 'gt', 'hn', 'sv', 'ni', 'cr', 'pa', 'co', 've'], '«Me da pena hablar» = tenho vergonha de falar. ¡Cuidado al traducir!']]},
    trato: {t: 'Tú, vos, vosotros', q: '¿Cómo se habla a un amigo y a un grupo?', v: [
      ['tú · vosotros', ['es'], 'En gran parte de España: «¿Vosotros venís?».'],
      ['vos · ustedes', ['ar', 'uy', 'py'], 'Voseo general: «vos sabés», «vos tenés».'],
      ['tú y vos · ustedes', ['gt', 'hn', 'sv', 'ni', 'cr', 'co', 'cl', 'bo', 'ec', 've'], 'Conviven tú y vos (en Chile, sobre todo voseo verbal coloquial: «¿cachái?»).'],
      ['tú · ustedes', ['mx', 'pa', 'cu', 'do', 'pr', 'pe', 'gq'], '«Ustedes» para el grupo, en situaciones formales e informales.']]},
  };
  const PAL = ['#C8462C', '#1F6B7A', '#E0A23A', '#7A3E8E', '#2E7356', '#D94F7A', '#1F5E8C', '#9A6510', '#6B6F80'];
  let cur = 'verguenza', sel = null;
  host.innerHTML = `
    <div class="map-ctrl" role="group" aria-label="Elige un concepto" lang="es">${Object.entries(C).map(([k, c]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${esc(c.t)}</button>`).join('')}</div>
    <div class="map-wrap"><div class="map-svg"><svg viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="Mapa de los países hispanohablantes"><rect width="${G.W}" height="${G.H}" fill="#DDEBEE"/><path d="${G.bg}" fill="#EFE7DA" stroke="#fff" stroke-width=".6"/>
      <text x="${G.br.x}" y="${G.br.y}" class="br">Brasil</text>
      ${ALL.map(k => `<path class="cty" data-c="${k}" d="${G.c[k].d}" tabindex="0" role="button" aria-label="${N[k]}"><title>${N[k]}</title></path>`).join('')}
      ${['cu', 'do', 'pr', 'gq', 'sv', 'cr', 'pa'].map(k => `<circle class="dot" data-c="${k}" cx="${G.c[k].x}" cy="${G.c[k].y}" r="7"><title>${N[k]}</title></circle>`).join('')}</svg></div>
      <aside class="map-side" lang="es" aria-live="polite"></aside></div>
    <p class="small">Mapa: Natural Earth (domínio público). As formas indicadas são usos coloquiais frequentes, não exclusivos de cada país, e convivem com a forma geral. Para confirmar, consulte o <a href="https://dle.rae.es/" target="_blank" rel="noopener">DLE</a> e o <a href="https://www.asale.org/damer/" target="_blank" rel="noopener">Diccionario de americanismos</a>.</p>`;
  const colorOf = k => { const c = C[cur]; const i = c.v.findIndex(v => v[1].includes(k)); return i < 0 ? '#ccc' : PAL[i % PAL.length]; };
  const side = host.querySelector('.map-side');
  const paint = () => {
    host.querySelectorAll('.cty,.dot').forEach(p => { p.style.fill = colorOf(p.dataset.c); p.classList.toggle('on', p.dataset.c === sel); });
    const c = C[cur];
    if (!sel) side.innerHTML = `<h4>${esc(c.q)}</h4><ul class="legend">${c.v.map((v, i) => `<li><i style="background:${PAL[i % PAL.length]}"></i><div><b>${esc(v[0])}</b><small>${v[1].map(k => N[k]).join(', ')}</small><p>${esc(v[2])}</p></div></li>`).join('')}</ul><p class="small">Toca un país para ver todas sus palabras.</p>`;
    else {
      side.innerHTML = `<button type="button" class="link" data-back>← volver a la leyenda</button><h4>${esc(N[sel])}</h4><ul class="legend">${Object.values(C).map(cc => { const i = cc.v.findIndex(v => v[1].includes(sel)); const v = cc.v[i]; return `<li><i style="background:${PAL[i % PAL.length]}"></i><div><small>${esc(cc.t)}</small><b>${esc(v[0])}</b></div></li>`; }).join('')}</ul>
        <p class="small">Compara con otro país: toca en el mapa.</p>`;
      side.querySelector('[data-back]').onclick = () => { sel = null; paint(); };
    }
  };
  host.querySelectorAll('.map-ctrl button').forEach(b => b.onclick = () => { cur = b.dataset.k; host.querySelectorAll('.map-ctrl button').forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); });
  host.querySelectorAll('.cty,.dot').forEach(p => { const go = () => { sel = p.dataset.c; paint(); }; p.addEventListener('click', go); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  paint();
})();
