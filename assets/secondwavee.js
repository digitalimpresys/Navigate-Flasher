'use strict';
// Riquadro con gli annunci di SecondWavee (usato nautico tra diportisti), in fondo a ogni pagina.
// Solo collegamenti: niente cookie e niente richieste a secondwavee.com finché non si clicca.
// Per cambiare un annuncio basta modificare ANNUNCI. La lingua segue l'attributo lang della pagina.
{
  const CARTELLA = new URL('img/', document.currentScript.src).href;
  const SITO = 'https://secondwavee.com/';
  const ANNUNCI = [
    {vai: '', // vetrina
      it: ['Ricambi e usato per la barca', 'Motore, vele, elettronica, luci: cerca anche con il codice del ricambio.', 'Guarda la vetrina'],
      en: ['Used parts and gear for your boat', 'Engine, sails, electronics, lights: you can search by part number too.', 'Browse the listings']},
    {vai: '#/sell',
      it: ['Hai pezzi fermi in cantina?', 'Mettili in vendita: l\'annuncio è gratuito e tratti direttamente con chi compra.', 'Vendi un pezzo'],
      en: ['Spare parts gathering dust?', 'Put them on sale: listing is free and you deal directly with the buyer.', 'Sell a part']},
    {vai: '#/wanted',
      it: ['Cerchi un pezzo introvabile?', 'Pubblica un «Cerco»: ti avvisiamo quando qualcuno lo mette in vendita.', 'Vai alla bacheca Cerco'],
      en: ['Looking for a rare part?', 'Post a wanted ad: we\'ll tell you when someone puts one on sale.', 'Go to the wanted board']}
  ];
  // La storia di un pezzo: assets/img/secondwavee-1.webp, -2 e cosi' via, nell'ordine delle frasi.
  const SCENE = [
    ['Fotografi il pezzo che non usi più', 'Take a photo of the part you no longer use'],
    ['Trovi chi lo cerca e lo consegni a mano', 'Find someone who needs it and hand it over'],
    ['Oppure lo spedisci', 'Or ship it'],
    ['E il pezzo torna in mare, su un\'altra barca', 'And the part goes back to sea, on another boat']
  ];
  const OGNI = 4500; // millisecondi per scena
  const E = 'M5 21C10 15 15 27 21 21S31 15 35 20C35 9 28 4 20 4 10 4 5 12 5 21 5 31 11 36 20 36 27 36 31 33 34 29';
  const LOGO = `<span class="swv-logo" role="img" aria-label="SecondWavee"><svg class="swv-onde" viewBox="0 0 132 96" aria-hidden="true"><path d="M6 38C22 18 38 18 54 38S86 58 102 38 120 22 126 30"/><path d="M6 66C22 46 38 46 54 66S86 86 102 66 120 50 126 58"/></svg><span aria-hidden="true">SecondWav<svg viewBox="0 0 40 40"><path d="${E}"/></svg><svg viewBox="0 0 40 40"><path d="${E}"/></svg></span></span>`;
  const due = (it, en) => `<span class="swv-it" lang="it">${it}</span><span class="swv-en" lang="en">${en}</span>`;

  const css = document.createElement('style');
  css.textContent = `
html:not([lang=en]) .swv-en,html[lang=en] .swv-it{display:none}
.swv{background:#f4f7fa;color:#0b2545;border-top:1px solid #d5dee7;padding:28px max(5vw,16px) 32px;font-size:16px;line-height:1.45}
.swv *{box-sizing:border-box}
.swv-in{max-width:1120px;margin:0 auto}
.swv-testa{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-bottom:16px}
.swv-tag{font-size:13px;font-weight:600;color:#3d5470;border:1px solid #b9c7d4;border-radius:6px;padding:1px 8px}
.swv-logo{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:21px;letter-spacing:-.02em}
.swv-logo svg{width:.6em;height:.6em;margin-left:.05em;fill:none;stroke:#0b2545;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}
.swv-logo .swv-onde{width:1.5em;height:1.1em;margin:0;stroke-width:12}
.swv-logo svg:not(.swv-onde):first-of-type,.swv-onde path:first-child{stroke:#0e7c86}
.swv-motto{color:#3d5470}
.swv-corpo{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px}
.swv a{color:#0b2545;text-decoration:none;border-radius:14px}
.swv a:focus-visible{outline:3px solid #ffc928;outline-offset:2px}
.swv-storia{position:relative;overflow:hidden;border-radius:14px;background:#0b2545;min-height:100%}
.swv-storia a{position:absolute;inset:0;display:block}
.swv-storia a:focus-visible{outline-offset:-4px}
.swv-scena{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .8s,visibility .8s}
.swv-scena.ora{opacity:1;visibility:visible}
.swv-scena img{width:100%;height:100%;object-fit:cover;object-position:50% 40%;display:block}
.swv-scena>span{position:absolute;left:0;right:0;bottom:0;padding:44px 18px 46px;font-size:19px;line-height:1.25;font-weight:700;color:#fff;background:linear-gradient(transparent,rgba(6,20,38,.88) 55%)}
.swv-tasti{position:absolute;left:8px;right:8px;bottom:4px;display:flex;align-items:center}
.swv-tasti button{display:flex;align-items:center;justify-content:center;width:32px;height:40px;padding:0;border:0;background:none;color:#fff;cursor:pointer}
.swv-tasti button:focus-visible{outline:3px solid #ffc928;outline-offset:-2px;border-radius:8px}
.swv-tasti i{width:10px;height:10px;border-radius:50%;border:2px solid #fff}
.swv-tasti [aria-current] i{background:#fff}
.swv-tasti .swv-pausa{margin-left:auto;width:40px}
.swv-pausa svg{width:20px;height:20px;fill:#fff}
.swv-lista{display:grid;gap:12px}
.swv-lista a{display:flex;flex-direction:column;gap:4px;background:#fff;border:1px solid #d5dee7;padding:14px 18px}
.swv-lista a:hover{border-color:#0e7c86}
.swv-lista a:hover .swv-vai{text-decoration:underline}
.swv-lista b{font-size:18px;line-height:1.25}
.swv-vai{font-weight:700;color:#0a5f67}
@media(max-width:760px){.swv-corpo{grid-template-columns:minmax(0,1fr);gap:12px}.swv-storia{min-height:0;aspect-ratio:4/3}.swv-scena>span{font-size:18px}}
@media(prefers-reduced-motion:reduce){.swv-scena{transition:none}}`;
  document.head.append(css);

  const box = document.createElement('aside');
  box.className = 'swv';
  box.setAttribute('aria-label', 'SecondWavee');
  box.innerHTML = `<div class="swv-in"><div class="swv-testa"><span class="swv-tag">${due('Annuncio', 'Ad')}</span>${LOGO}<span class="swv-motto">${due('Ricambi e usato tra diportisti', 'Parts and used gear, sailor to sailor')}</span></div><div class="swv-corpo"><div class="swv-storia"><a href="${SITO}" target="_blank" rel="noopener" aria-label="SecondWavee">${SCENE.map(f => `<span class="swv-scena"><img alt=""><span>${due(f[0], f[1])}</span></span>`).join('')}</a><div class="swv-tasti">${SCENE.map((f, n) => `<button type="button" aria-label="${n + 1} / ${SCENE.length}"><i></i></button>`).join('')}<button type="button" class="swv-pausa"></button></div></div><div class="swv-lista">${ANNUNCI.map(a =>
    `<a href="${SITO}${a.vai}" target="_blank" rel="noopener"><b>${due(a.it[0], a.en[0])}</b><span>${due(a.it[1], a.en[1])}</span><span class="swv-vai">${due(a.it[2], a.en[2])}</span></a>`).join('')}</div></div></div>`;
  const piede = document.querySelector('body > footer');
  if (piede) piede.before(box); else document.body.append(box);

  const scene = [...box.querySelectorAll('.swv-scena')], punti = [...box.querySelectorAll('.swv-tasti button:not(.swv-pausa)')], pausa = box.querySelector('.swv-pausa');
  let ora = 0, gira = !matchMedia('(prefers-reduced-motion:reduce)').matches, visibile = false, timer;
  // Ogni disegno si scarica solo quando serve: quello in mostra e il successivo.
  const carica = n => {
    const img = scene[n].querySelector('img');
    if (!img.src) img.src = `${CARTELLA}secondwavee-${n + 1}.webp`;
    return img;
  };
  const attendi = () => {
    clearTimeout(timer);
    if (!gira || !visibile) return;
    const poi = (ora + 1) % scene.length, img = carica(poi);
    timer = setTimeout(() => img.decode().then(() => { if (gira && visibile && poi === (ora + 1) % scene.length) mostra(poi); }, () => {}), OGNI);
  };
  const mostra = n => {
    ora = n;
    carica(n);
    scene.forEach((s, i) => s.classList.toggle('ora', i === n));
    punti.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    attendi();
  };
  const tasto = () => {
    const en = document.documentElement.lang === 'en';
    pausa.setAttribute('aria-label', gira ? (en ? 'Pause' : 'Ferma') : (en ? 'Play' : 'Riprendi'));
    pausa.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${gira ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'}"/></svg>`;
  };
  punti.forEach((b, n) => b.addEventListener('click', () => { gira = false; tasto(); mostra(n); }));
  pausa.addEventListener('click', () => { gira = !gira; tasto(); attendi(); });
  new MutationObserver(tasto).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  tasto();
  // Parte solo quando il riquadro si vede, e si ferma quando esce dallo schermo.
  new IntersectionObserver(v => {
    visibile = v[v.length - 1].isIntersecting;
    if (visibile) mostra(ora); else clearTimeout(timer);
  }, {rootMargin: '100px'}).observe(box);
}
