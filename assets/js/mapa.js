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
  Object.values(C).forEach(c => c.g = 'sent');
  // Expresiones y fraseologías. '*' = todos los demás países.
  Object.assign(C, {
    dinero: {g: 'idea', t: 'Sin dinero', q: '¿Cómo se dice «estou duro / sem grana»?', v: [
      ['estar sin blanca / no tener un duro', ['es'], 'España. «Blanca» y «duro» eran monedas antiguas.'],
      ['andar bruja', ['mx'], 'Coloquial en México: «ando bruja, no puedo salir».'],
      ['estar pelado', ['co'], 'Coloquial en Colombia (en otros países, «pelado» puede ser «careca» o «niño»).'],
      ['estar pelando', ['ve'], 'Coloquial en Venezuela.'],
      ['estar en la fuácata', ['cu'], 'Coloquial en Cuba: sin un centavo.'],
      ['estar misio', ['pe'], 'Coloquial en Perú.'],
      ['andar pato', ['cl'], 'Coloquial en Chile.'],
      ['estar sin un mango', ['ar', 'uy'], 'Río de la Plata. «Mango» = peso, dinero.'],
      ['no tener plata / no tener dinero', ['*'], 'La forma general. «Plata» = dinero en casi toda América.']]},
    fiesta: {g: 'idea', t: 'Ir de fiesta', q: '¿Cómo se dice «ir pra balada / curtir»?', v: [
      ['salir de marcha / ir de juerga', ['es'], 'Coloquial en España.'],
      ['ir de pachanga', ['mx'], '«Pachanga» = fiesta animada (México).'],
      ['rumbear / irse de rumba', ['co', 've'], 'Coloquial en Colombia y Venezuela.'],
      ['carretear', ['cl'], 'En Chile, «el carrete» es la fiesta.'],
      ['janguear', ['pr'], 'Puerto Rico, del inglés «hang out».'],
      ['salir de fiesta / parrandear', ['*'], 'Formas generales; «parranda» es muy común en el Caribe y Centroamérica.']]},
    trabajo: {g: 'idea', t: 'Trabajar', q: '¿Cómo se dice «trampar / ralar»?', v: [
      ['currar / el curro', ['es'], 'Coloquial en España.'],
      ['chambear / la chamba', ['mx', 'gt', 'hn', 'sv', 'pe'], 'Coloquial en México, Centroamérica y Perú.'],
      ['camellar / el camello', ['co'], 'Coloquial en Colombia: trabajar duro.'],
      ['pinchar / la pincha', ['cu'], 'Coloquial en Cuba.'],
      ['la pega', ['cl'], 'En Chile, «la pega» es el trabajo.'],
      ['laburar / el laburo', ['ar', 'uy'], 'Río de la Plata, del italiano «lavorare».'],
      ['trabajar / el trabajo', ['*'], 'La forma general.']]},
    nino: {g: 'idea', t: 'Niño, chico', q: '¿Cómo se dice «moleque / guri / piá»?', v: [
      ['chaval / crío', ['es'], 'Coloquial en España.'],
      ['chamaco', ['mx'], 'Coloquial en México.'],
      ['patojo', ['gt'], 'Coloquial en Guatemala.'],
      ['cipote', ['hn', 'sv'], 'Coloquial en Honduras y El Salvador.'],
      ['chavalo', ['ni'], 'Coloquial en Nicaragua.'],
      ['pelao / pelado', ['pa', 'co'], 'Coloquial en Panamá y Colombia.'],
      ['chamo', ['ve'], 'Venezuela: niño, joven y también «amigo».'],
      ['chibolo', ['pe'], 'Coloquial en Perú.'],
      ['cabro chico', ['cl'], 'Coloquial en Chile.'],
      ['pibe', ['ar', 'uy'], 'Río de la Plata.'],
      ['niño / chico', ['*'], 'Las formas generales.']]},
    novio: {g: 'idea', t: 'Novio, novia', q: '¿Cómo se dice «namorado(a)»?', v: [
      ['pololo / polola', ['cl'], 'En Chile, «pololear» es namorar. «Novio» suele indicar un compromiso más serio.'],
      ['enamorado / enamorada', ['pe'], 'En Perú se dice «mi enamorada» para la pareja de novios.'],
      ['novio / novia', ['*'], 'La forma general. ¡Ojo! En español «novio» es namorado y también noivo de casamiento.']]},
    tinto: {g: 'sentido', t: '«Un tinto»', q: '¿Qué pides si pides «un tinto»?', v: [
      ['café preto (cafezinho)', ['co'], 'En Colombia, «un tinto» es una taza pequeña de café negro.'],
      ['vinho tinto', ['*'], 'En los demás países, «tinto» es vino. ¡Imagina la confusión en un café de Bogotá!']]},
    guagua: {g: 'sentido', t: '«Guagua»', q: '¿Qué es una «guagua»?', v: [
      ['ônibus', ['cu', 'do', 'pr'], 'En el Caribe (y en Canarias, España) «la guagua» es el autobús.'],
      ['bebê', ['ec', 'pe', 'bo', 'cl'], 'En los Andes y en Chile, del quechua «wawa»: bebé.'],
      ['pouco usada', ['*'], 'En otros países se dice «autobús», «camión» (México) o «colectivo» (Argentina), y «bebé».']]},
    torta: {g: 'sentido', t: '«Torta»', q: '¿Qué te dan si pides «una torta»?', v: [
      ['um sanduíche', ['mx'], 'En México, la «torta» es un pan (bolillo, telera) relleno: ¡torta de jamón!'],
      ['bolo achatado; coloq. «tapa»', ['es'], 'En España el bolo es sobre todo «pastel» o «tarta», y «dar una torta» es dar una bofetada.'],
      ['um bolo / torta doce', ['*'], 'En gran parte de América, «torta» es el pastel de cumpleaños.']]},
    pasta: {g: 'sentido', t: '«Pasta»', q: '¿Qué significa «tener mucha pasta»?', v: [
      ['massa e, coloq., dinheiro', ['es'], 'En España, «la pasta» es también el dinero: «cuesta una pasta» = custa caro.'],
      ['massa (macarrão)', ['*'], 'En América, «pasta» es comida. Para dinero se dice «plata», «lana» (México), «guita» (Argentina)...']]},
    fresa: {g: 'sentido', t: '«Fresa»', q: '¿Una persona «fresa»?', v: [
      ['morango e pessoa esnobe', ['mx'], 'En México, «ser fresa» es ser patricinha/mauricinho.'],
      ['morango (mas se diz «frutilla»)', ['ar', 'uy', 'py', 'cl', 'bo', 'ec'], 'En el Cono Sur y en parte de los Andes, la fruta es «frutilla».'],
      ['morango', ['*'], 'Solo la fruta.']]},
    saludo: {g: 'jerga', t: '¿Qué onda?', q: '¿Cómo se saluda entre amigos («e aí?»)?', v: [
      ['¿Qué pasa, tío? / ¿Qué tal?', ['es'], 'Coloquial en España.'],
      ['¿Qué onda?', ['mx', 'gt', 'hn', 'sv', 'cl'], 'México, Centroamérica y también Chile.'],
      ['¿Qué bolá?', ['cu'], 'El saludo típico de Cuba.'],
      ['¿Quiubo? / ¿Qué más?', ['co'], 'Colombia. «¿Quiubo?» viene de «¿qué hubo?».'],
      ['¿Qué más, chamo?', ['ve'], 'Venezuela.'],
      ['¿Qué fue?', ['pe'], 'Coloquial en Perú.'],
      ['¿Diay, mae?', ['cr'], 'Costa Rica. «Diay» es una muletilla muy tica.'],
      ['¿Qué lo que?', ['do'], 'República Dominicana; en el chat, «klk».'],
      ['¿Qué es la que hay?', ['pr'], 'Puerto Rico.'],
      ['¿Todo bien? / ¿Qué hacés?', ['ar', 'uy'], 'Río de la Plata, con voseo.'],
      ['¿Qué tal? / ¿Cómo estás?', ['*'], 'Las formas generales.']]},
    amigo: {g: 'jerga', t: 'Amigo, colega', q: '¿Cómo se dice «mano / brother»?', v: [
      ['tío, tía / colega', ['es'], 'España: «¿Qué pasa, tía?».'],
      ['güey / carnal', ['mx'], 'México. En el chat, «wey».'],
      ['asere', ['cu'], 'Cuba: «¿Qué bolá, asere?».'],
      ['parce / parcero', ['co'], 'Colombia, sobre todo Medellín.'],
      ['pana', ['ve', 'pr', 'ec'], 'Venezuela, Puerto Rico y Ecuador.'],
      ['pata / causa', ['pe'], 'Perú: «mi pata» = meu parceiro.'],
      ['mae', ['cr'], 'Costa Rica, para chicos y chicas.'],
      ['fren', ['pa'], 'Panamá, del inglés «friend».'],
      ['cumpa', ['bo'], 'Bolivia, de «compadre / compañero».'],
      ['amigo, amiga / compa', ['*'], 'Las formas generales.']]},
    yamismo: {g: 'jerga', t: 'Ahora mismo', q: '¿Cómo se dice «agora mesmo / rapidinho»?', v: [
      ['ahorita', ['mx'], '¡Ojo! En México «ahorita» puede ser ahora… o más tarde.'],
      ['al tiro', ['cl'], 'Chile: «vuelvo al tiro».'],
      ['al toque', ['pe', 'ar', 'uy'], 'Perú y Río de la Plata.'],
      ['ya mismo', ['co', 'ec'], '¡Ojo! En Ecuador «ya mismo» suele ser «daqui a pouco».'],
      ['ahora mismo / enseguida', ['*'], 'Las formas generales.']]},
    chisme: {g: 'jerga', t: 'Fofoca', q: '¿Cómo se dice «fofoca / fofocar»?', v: [
      ['cotilleo / cotillear', ['es'], 'España.'],
      ['copucha / copuchar', ['cl'], 'Chile.'],
      ['chusmerío / chusmear', ['ar', 'uy'], 'Río de la Plata.'],
      ['bochinche', ['pr', 'do'], 'Caribe: chisme, alboroto.'],
      ['chisme / chismear', ['*'], 'La forma general. «Chismoso/a» = fofoqueiro/a.']]},
    compartidas: {g: 'comp', t: 'Compartidas', q: 'Fraseologías que se entienden en todo el mundo hispánico', v: [
      ['Compartidas por los 21 países', ['*'], 'Estas expresiones son de uso general. Muchas tienen equivalente directo en portugués: ¡aprovecha la cercanía, pero confirma siempre!']],
      x: [['meter la pata', 'pisar na bola, dar um fora'], ['tomar el pelo', 'tirar sarro, zoar'], ['estar en las nubes', 'estar no mundo da lua'], ['ponerse las pilas', 'se ligar, se esforçar'], ['costar un ojo de la cara', 'custar os olhos da cara'], ['echar una mano', 'dar uma mão'], ['no tener pelos en la lengua', 'não ter papas na língua'], ['ser pan comido', 'ser moleza'], ['dar en el clavo', 'acertar na mosca'], ['estar hasta las narices', 'estar por aqui (de saco cheio)']]},
    abrev: {g: 'comp', t: 'Abreviaturas del chat', q: 'Así se escribe en el chat (en casi todos los países)', v: [
      ['Compartidas por los 21 países', ['*'], 'Las abreviaturas viajan por internet y se usan en todo el mundo hispánico.']],
      x: [['jajaja / jsjs', 'kkkk / rsrs'], ['xd', 'risada (carinha)'], ['q / k', 'que'], ['xq / pq', 'por qué / porque'], ['tqm', 'te quiero mucho'], ['ntp', 'no te preocupes'], ['xfa / porfa', 'por favor'], ['bn / tmb', 'bien / también'], ['dnd', 'dónde'], ['finde', 'fin de semana']]},
    anglic: {g: 'comp', t: 'Internet y anglicismos', q: 'Palabras de internet que vinieron del inglés', v: [
      ['Compartidas por los 21 países', ['*'], 'Muchas tienen alternativa en español: ¡compáralas!']],
      x: [['crush', 'amor platónico'], ['stalkear', 'fuçar o perfil (cotillear, chusmear)'], ['cringe', 'vergonha alheia (vergüenza ajena)'], ['spoiler / spoilear', 'contar el final'], ['random', 'aleatorio, sin sentido'], ['mood', 'estado de ánimo'], ['shippear', 'torcer por um casal'], ['hater', 'quien critica todo'], ['dar like / likear', 'curtir (dar «me gusta»)'], ['bro', 'hermano, amigo']]},
  });
  Object.values(C).forEach(c => { const used = c.v.flatMap(v => v[1]).filter(k => k !== '*'); c.v.forEach(v => { if (v[1].includes('*')) v[1] = ALL.filter(k => !used.includes(k)); }); });
  const TABS = {sent: 'Sentimientos', expr: 'Expresiones y fraseologías'};
  const GRP = {sent: '', idea: 'Misma idea, distintas expresiones', sentido: 'Misma palabra, distinto significado', jerga: 'Jergas y saludos', comp: 'Compartidas: frases, chat e internet'};
  const inTab = (c, t) => t === 'sent' ? c.g === 'sent' : c.g !== 'sent';
  const PAL = ['#C8462C', '#1F6B7A', '#E0A23A', '#7A3E8E', '#2E7356', '#D94F7A', '#1F5E8C', '#9A6510', '#3E8E7A', '#B5562F', '#6B6F80'];
  let tab = 'sent', cur = 'verguenza', sel = null;
  host.innerHTML = `
    <div class="map-tabs" role="tablist" lang="es">${Object.entries(TABS).map(([k, t]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${k === tab}">${k === 'sent' ? '💛' : '💬'} ${esc(t)}</button>`).join('')}</div>
    <div class="map-ctrl" role="group" aria-label="Elige un concepto" lang="es"></div>
    <div class="map-wrap"><div class="map-svg"><svg viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="Mapa de los países hispanohablantes"><rect width="${G.W}" height="${G.H}" fill="#DDEBEE"/><path d="${G.bg}" fill="#EFE7DA" stroke="#fff" stroke-width=".6"/>
      <text x="${G.br.x}" y="${G.br.y}" class="br">Brasil</text>
      ${ALL.map(k => `<path class="cty" data-c="${k}" d="${G.c[k].d}" tabindex="0" role="button" aria-label="${N[k]}"><title>${N[k]}</title></path>`).join('')}
      ${['cu', 'do', 'pr', 'gq', 'sv', 'cr', 'pa'].map(k => `<circle class="dot" data-c="${k}" cx="${G.c[k].x}" cy="${G.c[k].y}" r="7"><title>${N[k]}</title></circle>`).join('')}</svg></div>
      <aside class="map-side" lang="es" aria-live="polite"></aside></div>
    <p class="small">Mapa: Natural Earth (domínio público). As formas indicadas são usos coloquiais frequentes, não exclusivos de cada país, e convivem com a forma geral; o uso também varia por região, idade e grupo social. Para confirmar, consulte o <a href="https://dle.rae.es/" target="_blank" rel="noopener">DLE</a> e o <a href="https://www.asale.org/damer/" target="_blank" rel="noopener">Diccionario de americanismos</a>.</p>`;
  const ctrl = host.querySelector('.map-ctrl');
  const drawCtrl = () => {
    let last = null, h = '';
    Object.entries(C).filter(([, c]) => inTab(c, tab)).forEach(([k, c]) => {
      if (GRP[c.g] && c.g !== last) h += `<span class="map-grp">${esc(GRP[c.g])}</span>`;
      last = c.g; h += `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${esc(c.t)}</button>`;
    });
    ctrl.innerHTML = h;
    ctrl.querySelectorAll('button').forEach(b => b.onclick = () => { cur = b.dataset.k; ctrl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); });
  };
  const colorOf = k => { const c = C[cur]; const i = c.v.findIndex(v => v[1].includes(k)); return i < 0 ? '#ccc' : PAL[i % PAL.length]; };
  const side = host.querySelector('.map-side');
  const paint = () => {
    host.querySelectorAll('.cty,.dot').forEach(p => { p.style.fill = colorOf(p.dataset.c); p.classList.toggle('on', p.dataset.c === sel); });
    const c = C[cur];
    if (!sel) {
      side.innerHTML = `<h4>${esc(c.q)}</h4><ul class="legend">${c.v.map((v, i) => `<li><i style="background:${PAL[i % PAL.length]}"></i><div><b>${esc(v[0])}</b><small>${v[1].length === ALL.length ? 'Todos los países hispanohablantes' : v[1].map(k => N[k]).join(', ')}</small><p>${esc(v[2])}</p></div></li>`).join('')}</ul>
        ${c.x ? `<ul class="frases">${c.x.map(([es, pt]) => `<li><b>${esc(es)}</b><span lang="pt-BR">${esc(pt)}</span></li>`).join('')}</ul>` : ''}
        <p class="small">Toca un país para ver todas sus ${tab === 'sent' ? 'palabras' : 'expresiones'}.</p>`;
    } else {
      side.innerHTML = `<button type="button" class="link" data-back>← volver a la leyenda</button><h4>${esc(N[sel])}</h4><ul class="legend">${Object.values(C).filter(cc => inTab(cc, tab) && cc.g !== 'comp').map(cc => { const i = cc.v.findIndex(v => v[1].includes(sel)); if (i < 0) return ''; const v = cc.v[i]; return `<li><i style="background:${PAL[i % PAL.length]}"></i><div><small>${esc(cc.t)}</small><b>${esc(v[0])}</b></div></li>`; }).join('')}</ul>
        <p class="small">Compara con otro país: toca en el mapa.</p>`;
      side.querySelector('[data-back]').onclick = () => { sel = null; paint(); };
    }
  };
  host.querySelectorAll('.map-tabs button').forEach(b => b.onclick = () => {
    tab = b.dataset.t; host.querySelectorAll('.map-tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
    cur = Object.keys(C).find(k => inTab(C[k], tab)); drawCtrl(); paint();
  });
  host.querySelectorAll('.cty,.dot').forEach(p => { const go = () => { sel = p.dataset.c; paint(); }; p.addEventListener('click', go); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  drawCtrl(); paint();
})();
