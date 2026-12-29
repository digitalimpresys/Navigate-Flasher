// Demo di Navigate Core Junior nel browser: accende la modalità dimostrativa dell'app (js/demo-node.js)
// senza telefono. Lo inserisce tools/junior_demo.py prima di demo-node.js e app-bridge.js.
(function () {
  // Nel browser non c'è Capacitor: app-bridge.js deve credersi nell'app, poi risponde il nodo finto.
  window.Capacitor = { isNativePlatform: () => true, Plugins: {} };
  try {
    localStorage.setItem('nc.demoNode', '1');
    localStorage.setItem('nc.tiles', 'online');
    localStorage.setItem('nc.options', JSON.stringify({ compass: true, n2k: true, ais: true }));
    // Lingua scelta nel portale: arriva solo alla prima pagina, poi vale quella scelta nell'app.
    const l = new URLSearchParams(location.search).get('l');
    if (l === 'it' || l === 'en') localStorage.setItem('nc.lang', l);
  } catch { /* storage non disponibile: la demo non parte */ }
  // La casella "Modalità dimostrativa" qui non serve: spegnerla lascerebbe l'app senza dati.
  const s = document.createElement('style');
  s.textContent = '#demo-row{display:none!important}';
  document.head.append(s);
})();
