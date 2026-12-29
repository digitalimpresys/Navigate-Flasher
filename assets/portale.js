'use strict';
// Lo stesso portale gira su navigatecore.net e su GitHub Pages: cambiano la demo e qualche riga di testo.
const SUL_DOMINIO = /(^|\.)navigatecore\.net$/.test(location.hostname);
const PORTALE = {
  demo: SUL_DOMINIO ? 'https://demo.navigatecore.net/' : 'http://80.211.90.24:8080/',
  // App su Google Play: con online a false i collegamenti spariscono (per esempio se l'app viene ritirata).
  play: {url: 'https://play.google.com/store/apps/details?id=com.navigatecorejunior.app', online: true},
  // App su App Store (iPhone e iPad). Senza paese nell'indirizzo, Apple apre lo store di chi visita.
  appstore: {url: 'https://apps.apple.com/app/id6852385735', online: true},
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

  // Tablet e telefono: le voci del menu e le lingue stanno in un menu a discesa (vedi portale.css)
  document.querySelectorAll('.bar').forEach(bar => {
    const nav = bar.querySelector('nav');
    if (!nav) return;
    nav.id = nav.id || 'menu-portale';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-btn';
    btn.setAttribute('aria-controls', nav.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="it">Menu</span><span class="en">Menu</span>';
    nav.before(btn);
    bar.classList.add('a-discesa');
    const set = open => { bar.classList.toggle('aperto', open); btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', () => set(!bar.classList.contains('aperto')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', e => { if (!bar.contains(e.target)) set(false); });
  });

  document.querySelectorAll('a[data-demo]').forEach(a => { a.href = PORTALE.demo; });

  for (const s of ['play', 'appstore'])
    document.querySelectorAll(`a[data-${s}]`).forEach(a => { a.href = PORTALE[s].url; a.hidden = !PORTALE[s].online; });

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
