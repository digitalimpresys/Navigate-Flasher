'use strict';
// Riquadro con gli annunci di SecondWavee (usato nautico tra diportisti), in fondo a ogni pagina.
// Solo collegamenti: niente cookie e niente richieste a secondwavee.com finché non si clicca.
// Per cambiare un annuncio basta modificare ANNUNCI. La lingua segue l'attributo lang della pagina.
{
  const FOTO = new URL('img/secondwavee-diportisti.webp', document.currentScript.src).href;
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
.swv-foto{display:block;min-height:100%;overflow:hidden;position:relative}
.swv-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 35%}
.swv-lista{display:grid;gap:12px}
.swv-lista a{display:flex;flex-direction:column;gap:4px;background:#fff;border:1px solid #d5dee7;padding:14px 18px}
.swv-lista a:hover{border-color:#0e7c86}
.swv-lista a:hover .swv-vai{text-decoration:underline}
.swv-lista b{font-size:18px;line-height:1.25}
.swv-vai{font-weight:700;color:#0a5f67}
@media(max-width:760px){.swv-corpo{grid-template-columns:minmax(0,1fr);gap:12px}.swv-foto{min-height:0;aspect-ratio:16/9}}`;
  document.head.append(css);

  const box = document.createElement('aside');
  box.className = 'swv';
  box.setAttribute('aria-label', 'SecondWavee');
  box.innerHTML = `<div class="swv-in"><div class="swv-testa"><span class="swv-tag">${due('Annuncio', 'Ad')}</span>${LOGO}<span class="swv-motto">${due('Ricambi e usato tra diportisti', 'Parts and used gear, sailor to sailor')}</span></div><div class="swv-corpo"><a class="swv-foto" href="${SITO}" target="_blank" rel="noopener" aria-label="SecondWavee"><img src="${FOTO}" width="1200" height="675" loading="lazy" alt=""></a><div class="swv-lista">${ANNUNCI.map(a =>
    `<a href="${SITO}${a.vai}" target="_blank" rel="noopener"><b>${due(a.it[0], a.en[0])}</b><span>${due(a.it[1], a.en[1])}</span><span class="swv-vai">${due(a.it[2], a.en[2])}</span></a>`).join('')}</div></div></div>`;
  const piede = document.querySelector('body > footer');
  if (piede) piede.before(box); else document.body.append(box);
}
