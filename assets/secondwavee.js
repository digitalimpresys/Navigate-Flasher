'use strict';
// Riquadro con gli annunci di SecondWavee (usato nautico tra diportisti), in fondo a ogni pagina.
// Solo collegamenti: niente cookie e niente richieste a secondwavee.com finché non si clicca.
// Per cambiare un annuncio basta modificare ANNUNCI. La lingua segue l'attributo lang della pagina.
{
  const SITO = 'https://secondwavee.com/';
  const ANNUNCI = [
    {vai: '', // vetrina
      it: ['Ricambi e usato per la barca', 'Motore, vele, elettronica, luci: cerca anche con il codice del ricambio.', 'Guarda la vetrina'],
      en: ['Used parts and gear for your boat', 'Engine, sails, electronics, lights: you can search by part number too.', 'Browse the listings'],
      img: '<g fill="#9fdde1"><path id="swv-p" d="M100 56C84 50 76 26 90 14c14-8 26 10 20 26-2 8-5 12-10 16z"/><use href="#swv-p" transform="rotate(120 100 60)"/><use href="#swv-p" transform="rotate(240 100 60)"/></g><circle cx="100" cy="60" r="11" fill="#fff"/><circle cx="100" cy="60" r="4" fill="#0b2545"/>'},
    {vai: '#/sell',
      it: ['Hai pezzi fermi in cantina?', 'Mettili in vendita: l\'annuncio è gratuito e tratti direttamente con chi compra.', 'Vendi un pezzo'],
      en: ['Spare parts gathering dust?', 'Put them on sale: listing is free and you deal directly with the buyer.', 'Sell a part'],
      img: '<g transform="rotate(-12 100 60)"><path d="M62 34h58l26 26-26 26H62a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6z" fill="#ffc928"/><circle cx="125" cy="60" r="6" fill="#0b2545"/><path d="M90 42v30H70zM94 48v24h13z" fill="#0b2545"/><path d="M68 76h41l-6 6H74z" fill="#0b2545"/></g>'},
    {vai: '#/wanted',
      it: ['Cerchi un pezzo introvabile?', 'Pubblica un «Cerco»: ti avvisiamo quando qualcuno lo mette in vendita.', 'Vai alla bacheca Cerco'],
      en: ['Looking for a rare part?', 'Post a wanted ad: we\'ll tell you when someone puts one on sale.', 'Go to the wanted board'],
      img: '<path d="M119 73l26 26" stroke="#ffc928" stroke-width="12" stroke-linecap="round"/><circle cx="96" cy="52" r="33" fill="#fff"/><circle cx="96" cy="52" r="33" fill="none" stroke="#3fc1c9" stroke-width="7"/><path d="M96 31l18 10.500v21L96 73 78 62.500v-21z" fill="#0b2545"/><circle cx="96" cy="52" r="8" fill="#fff"/>'}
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
.swv-lista{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.swv a{display:flex;flex-direction:column;background:#fff;border:1px solid #d5dee7;border-radius:14px;overflow:hidden;color:#0b2545;text-decoration:none}
.swv a:hover{border-color:#0e7c86}
.swv a:hover .swv-vai{text-decoration:underline}
.swv a:focus-visible{outline:3px solid #ffc928;outline-offset:2px}
.swv-img{display:block;width:100%;height:116px;background:#0b2545;flex:none}
.swv-txt{display:flex;flex-direction:column;flex:1;gap:6px;padding:14px 16px 16px}
.swv-txt b{font-size:18px;line-height:1.25}
.swv-vai{margin-top:auto;padding-top:6px;font-weight:700;color:#0a5f67}
@media(max-width:760px){.swv-lista{grid-template-columns:minmax(0,1fr);gap:12px}.swv a{flex-direction:row}.swv-img{width:104px;height:auto}}`;
  document.head.append(css);

  const box = document.createElement('aside');
  box.className = 'swv';
  box.setAttribute('aria-label', 'SecondWavee');
  box.innerHTML = `<div class="swv-in"><div class="swv-testa"><span class="swv-tag">${due('Annuncio', 'Ad')}</span>${LOGO}<span class="swv-motto">${due('Ricambi e usato tra diportisti', 'Parts and used gear, sailor to sailor')}</span></div><div class="swv-lista">${ANNUNCI.map(a =>
    `<a href="${SITO}${a.vai}" target="_blank" rel="noopener"><svg class="swv-img" viewBox="0 0 200 120" aria-hidden="true">${a.img}</svg><span class="swv-txt"><b>${due(a.it[0], a.en[0])}</b><span>${due(a.it[1], a.en[1])}</span><span class="swv-vai">${due(a.it[2], a.en[2])}</span></span></a>`).join('')}</div></div>`;
  const piede = document.querySelector('body > footer');
  if (piede) piede.before(box); else document.body.append(box);
}
