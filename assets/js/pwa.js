/* PROFE.IA · instalar como app (PWA) */
(() => {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  const dlg = document.createElement('dialog');
  dlg.className = 'pwa-dlg';
  dlg.innerHTML = `<form method="dialog"><img src="assets/icons/icon-192.png" alt="" width="72" height="72"><h3>Instalar o PROFE.IA</h3>
    <p class="pwa-ok" hidden>✅ O app já está instalado neste aparelho.</p>
    <div class="pwa-ios"><p><b>iPhone e iPad (Safari):</b></p><ol><li>Toque em <b>Compartilhar</b> <span aria-hidden="true">⬆️</span> na barra do Safari.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>.</li></ol></div>
    <div class="pwa-and"><p><b>Android (Chrome) e computador (Chrome ou Edge):</b></p><ol><li>Toque em <b>Instalar agora</b> (se aparecer) ou no menu <b>⋮</b> › <b>Instalar app</b> / <b>Adicionar à tela inicial</b>.</li></ol><button type="button" class="btn" data-go hidden>📲 Instalar agora</button></div>
    <p class="small">O app é o próprio site: gratuito, sem loja e sem cadastro. Depois da primeira visita, as páginas e os jogos abrem mesmo sem internet. Os PDFs do Drive e o VLibras precisam de conexão.</p>
    <button class="btn ghost" value="close">Fechar</button></form>`;
  document.body.appendChild(dlg);
  const go = dlg.querySelector('[data-go]');
  go.onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; dlg.close(); };
  const open = e => {
    e && e.preventDefault();
    dlg.querySelector('.pwa-ok').hidden = !standalone;
    dlg.querySelector('.pwa-ios').hidden = !ios && !!deferred;
    go.hidden = !deferred;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  };
  document.querySelectorAll('[data-install]').forEach(a => a.addEventListener('click', open));
})();
