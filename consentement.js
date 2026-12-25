// Google Analytics n'est chargé qu'après l'accord du visiteur. Choix gardé 6 mois,
// modifiable à tout moment par le lien « Gérer les cookies » en bas de page.
(function () {
  var ID = 'G-PRTR7LJLGD', CLE = 'cc-cookies', DUREE = 180 * 864e5, bandeau;

  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE));
      return c && Date.now() - c.date < DUREE ? c.choix : null;
    } catch (e) { return null; }
  }

  function charger() {
    window['ga-disable-' + ID] = false;
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { cookie_expires: 33696000 }); // 13 mois
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function couper() {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var nom = c.split('=')[0].trim();
      if (nom.indexOf('_ga') !== 0) return;
      ['', ';domain=' + location.hostname, ';domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = nom + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }

  function choisir(choix) {
    try { localStorage.setItem(CLE, JSON.stringify({ choix: choix, date: Date.now() })); } catch (e) { /* navigation privée */ }
    if (choix === 'oui') charger(); else couper();
    if (bandeau) { bandeau.remove(); bandeau = null; }
  }

  function afficher() {
    if (bandeau) return;
    bandeau = document.createElement('div');
    bandeau.className = 'cc-cookies';
    bandeau.setAttribute('role', 'region');
    bandeau.setAttribute('aria-label', 'Choix des cookies');
    bandeau.innerHTML = '<p>Nous aimerions utiliser Google Analytics pour savoir quelles pages sont utiles. Vous pouvez refuser, le site marche pareil. <a href="/confidentialite.html#cookies">En savoir plus</a></p>' +
      '<div><button type="button" data-choix="non">Refuser</button><button type="button" data-choix="oui">Accepter</button></div>';
    bandeau.addEventListener('click', function (e) {
      var c = e.target.getAttribute('data-choix');
      if (c) choisir(c);
    });
    document.body.appendChild(bandeau);
  }

  var style = document.createElement('style');
  style.textContent = '.cc-cookies{position:fixed;left:12px;right:12px;bottom:12px;z-index:200;max-width:460px;margin:0 auto;background:#fff;color:#23423A;border:1px solid rgba(35,66,58,.18);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:14px 16px;font-size:14px;line-height:1.45;text-align:left}' +
    '.cc-cookies p{margin:0 0 10px;color:#23423A;font-size:14px}.cc-cookies a{color:#23423A;text-decoration:underline}.cc-cookies div{display:flex;gap:10px}' +
    '.cc-cookies button{flex:1;min-height:44px;border-radius:22px;border:1px solid #23423A;background:#23423A;color:#fff;font:600 14px/1 inherit;font-family:inherit;cursor:pointer}' +
    '.cc-gerer{display:block;margin:14px auto 0;padding:10px;background:none;border:0;color:rgba(255,255,255,.75);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}';
  document.head.appendChild(style);

  var pied = document.querySelector('footer');
  if (pied) {
    var lien = document.createElement('button');
    lien.type = 'button';
    lien.className = 'cc-gerer';
    lien.textContent = 'Gérer les cookies';
    lien.onclick = afficher;
    pied.appendChild(lien);
  }

  var choix = lire();
  if (choix === 'oui') charger();
  else if (choix !== 'non') afficher();
})();
