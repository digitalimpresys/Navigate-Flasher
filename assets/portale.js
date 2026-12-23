'use strict';
// Lo stesso portale gira su navigatecore.net e su GitHub Pages: cambiano la demo e qualche riga di testo.
const SUL_DOMINIO = /(^|\.)navigatecore\.net$/.test(location.hostname);
const PORTALE = {
  demo: SUL_DOMINIO ? 'https://demo.navigatecore.net/' : 'http://80.211.90.24:8080/',
  // App su Google Play: con online a false i collegamenti spariscono (per esempio se l'app viene ritirata).
  play: {url: 'https://play.google.com/store/apps/details?id=com.navigatecorejunior.app', online: true},
  // Contatti pubblici: finché sono vuoti la pagina dice che arriveranno.
  contatti: {email: 'tecnoproget.italia@gmail.com', telefono: '+39 373 514 2081', indirizzo: ''}
};
{
  const root = document.documentElement;
  root.classList.toggle('sul-dominio', SUL_DOMINIO);
  const title = document.querySelector('title[data-en]'), titleIt = document.title;
  const setLang = l => {
    root.lang = l;
    if (title) document.title = l === 'en' ? title.dataset.en : titleIt;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  };
  let lang = (navigator.language || 'it').startsWith('it') ? 'it' : 'en';
  try { lang = localStorage.getItem('lang') || lang; } catch (e) {}
  setLang(lang === 'it' ? 'it' : 'en');
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem('lang', b.dataset.l); } catch (e) {}
    setLang(b.dataset.l);
  }));

  document.querySelectorAll('a[data-demo]').forEach(a => { a.href = PORTALE.demo; });

  document.querySelectorAll('a[data-play]').forEach(a => { a.href = PORTALE.play.url; a.hidden = !PORTALE.play.online; });

  const box = document.getElementById('dati-contatto'), c = PORTALE.contatti;
  if (box && (c.email || c.telefono || c.indirizzo)) {
    const row = (it, en, value, href) => {
      if (!value) return;
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.innerHTML = `<span class="it">${it}</span><span class="en">${en}</span>`;
      const v = href ? document.createElement('a') : document.createElement('span');
      if (href) v.href = href;
      v.textContent = value;
      dd.append(v);
      box.append(dt, dd);
    };
    row('Email', 'Email', c.email, 'mailto:' + c.email);
    row('Telefono', 'Phone', c.telefono, 'tel:' + c.telefono.replace(/[^+\d]/g, ''));
    row('Indirizzo', 'Address', c.indirizzo);
    document.getElementById('contatti-in-arrivo').hidden = true;
  }
}
