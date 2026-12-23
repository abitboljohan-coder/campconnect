// Créateur de livret d'accueil. Tout reste dans le navigateur du gérant : rien n'est envoyé.
(function () {
  var CLE = 'cc-livret', $ = function (i) { return document.getElementById(i); };
  var JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  var SERVICES = [['Piscine', '10 h – 20 h'], ['Restaurant', '12 h – 14 h, 19 h – 22 h'], ['Bar', '10 h – 23 h'], ['Épicerie', '8 h – 12 h'], ['Pain frais', '8 h – 10 h'], ['Laverie', '8 h – 21 h'], ['Club enfants', '10 h – 12 h'], ['Aire de jeux', '9 h – 22 h']];
  var COULEURS = ['#23423A', '#1F5F8B', '#0F766E', '#B4483A', '#7A4B8C', '#8A5A17'];
  var ETAPES = ['Camping', 'Essentiel', 'Horaires', 'Animations', 'Règles', 'Autour'];
  var d = { couleur: COULEURS[0], silence1: '23 h', silence2: '7 h', vitesse: '10\u00a0km/h', s: {} }, etape = 0, demarre = false;
  try { d = Object.assign(d, JSON.parse(localStorage.getItem(CLE) || '{}')); d.s = d.s || {}; } catch (e) {}
  if (COULEURS.indexOf(d.couleur) < 0) d.couleur = COULEURS[0];
  function suivre(n, p) { if (typeof gtag === 'function') gtag('event', n, p || {}); }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} if (!demarre) { demarre = true; suivre('livret_commence'); } }
  function el(tag, cl, txt) { var n = document.createElement(tag); if (cl) n.className = cl; if (txt != null) n.textContent = txt; return n; }

  // ── Formulaire ──
  var services = $('services');
  SERVICES.forEach(function (s, i) {
    var l = el('div', 'svc'), id = 'svc' + i, lab = el('label'), c = el('input'), h = el('input');
    c.type = 'checkbox'; c.id = id; c.checked = d.s[s[0]] != null; lab.htmlFor = id; lab.append(c, el('span', '', s[0]));
    h.type = 'text'; h.maxLength = 60; h.value = d.s[s[0]] != null ? d.s[s[0]] : s[1]; h.hidden = !c.checked; h.setAttribute('aria-label', 'Horaires : ' + s[0]);
    c.onchange = function () { h.hidden = !c.checked; if (c.checked) d.s[s[0]] = h.value; else delete d.s[s[0]]; garder(); dessiner(); };
    h.oninput = function () { d.s[s[0]] = h.value; garder(); dessiner(); };
    l.append(lab, h); services.append(l);
  });
  JOURS.forEach(function (j, i) {
    var l = el('label', 'jour'), c = el('input'); c.type = 'text'; c.dataset.k = 'j' + i; c.maxLength = 90;
    c.placeholder = ['Pot d\'accueil, 18 h, au bar', 'Tournoi de pétanque, 17 h', 'Soirée loto, 20 h 30', 'Paëlla géante, 19 h 30', 'Concert, 21 h', 'Arrivées', 'Marché, 9 h, au village'][i];
    l.append(el('b', '', j), c); $('jours').append(l);
  });
  COULEURS.forEach(function (c, i) {
    var b = el('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', 'Couleur ' + (i + 1)); b.setAttribute('aria-pressed', c === d.couleur);
    b.onclick = function () { d.couleur = c; document.querySelectorAll('#couleurs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); garder(); dessiner(); };
    $('couleurs').append(b);
  });
  document.querySelectorAll('[data-k]').forEach(function (c) {
    if (d[c.dataset.k] != null) c.value = d[c.dataset.k];
    c.addEventListener('input', function () { d[c.dataset.k] = c.value; garder(); dessiner(); });
  });
  $('logo').onchange = function () {
    var f = this.files[0]; if (!f || !/^image\//.test(f.type)) return;
    var u = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 420 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      d.logo = c.toDataURL('image/png'); URL.revokeObjectURL(u); garder(); dessiner();
    };
    im.onerror = function () { URL.revokeObjectURL(u); alert('Cette image ne s\'ouvre pas. Essayez un fichier JPG ou PNG.'); };
    im.src = u;
  };
  $('sans-logo').onclick = function () { delete d.logo; $('logo').value = ''; garder(); dessiner(); };

  // ── Étapes ──
  ETAPES.forEach(function (n, i) { var b = el('button', '', n); b.type = 'button'; b.onclick = function () { aller(i); }; $('onglets').append(b); });
  function aller(i, sansDefiler) {
    etape = Math.max(0, Math.min(ETAPES.length - 1, i));
    document.querySelectorAll('.etape').forEach(function (e, k) { e.hidden = k !== etape; });
    document.querySelectorAll('#onglets button').forEach(function (b, k) { if (k === etape) { b.setAttribute('aria-current', 'step'); if (!sansDefiler) $('onglets').scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); } else b.removeAttribute('aria-current'); });
    $('avant').style.visibility = etape ? 'visible' : 'hidden';
    $('suite').textContent = etape === ETAPES.length - 1 ? 'Voir mon livret' : 'Continuer';
    if (!sansDefiler && $('outil').getBoundingClientRect().top < 0) $('outil').scrollIntoView({ behavior: 'smooth' });
  }
  $('avant').onclick = function () { aller(etape - 1); };
  $('form').onsubmit = function (e) { e.preventDefault(); if (etape === ETAPES.length - 1) $('apercu').scrollIntoView({ behavior: 'smooth' }); else aller(etape + 1); };

  // ── Livret (toujours en textContent) ──
  function v(k) { return (d[k] || '').trim(); }
  function bloc(titre, lignes, cl) {
    lignes = lignes.filter(Boolean); if (!lignes.length) return null;
    var b = el('section', 'l-bloc ' + (cl || '')); b.append(el('h3', '', titre));
    lignes.forEach(function (l) {
      if (typeof l === 'string') { b.append(el('p', 'l-puce', l)); return; }
      var r = el('div', 'l-ligne'); r.append(el('b', '', l[0]), el('span', '', l[1])); b.append(r);
    });
    return b;
  }
  function si(nom, k) { return v(k) ? [nom, v(k)] : null; }
  function dessiner() {
    var f = $('feuille'); f.style.setProperty('--c', d.couleur); f.textContent = '';
    var t = el('header', 'l-tete');
    if (d.logo && /^data:image\/png;base64,/.test(d.logo)) { var im = el('img'); im.src = d.logo; im.alt = ''; t.append(im); }
    var tt = el('div'); tt.append(el('small', '', 'Bienvenue'), el('h2', '', v('nom') || 'Votre camping')); t.append(tt); f.append(t);
    f.append(el('p', 'l-mot', v('mot') || 'Toute l\'équipe vous souhaite un beau séjour.'));
    var wifi = el('div', 'l-wifi');
    if (v('wifi') || v('code')) { [['Wi-Fi', v('wifi')], ['Code', v('code')]].forEach(function (x) { if (x[1]) { var q = el('div'); q.append(el('small', '', x[0]), el('strong', '', x[1])); wifi.append(q); } }); f.append(wifi); }
    var g = el('div', 'l-grille');
    [
      bloc('L\'accueil', [si('Ouvert', 'accueil'), si('Téléphone', 'tel'), si('La nuit', 'nuit'), si('Barrière', 'barriere')]),
      bloc('Les horaires', SERVICES.map(function (s) { return d.s[s[0]] != null ? [s[0], (d.s[s[0]] || '').trim()] : null; })),
      bloc('Cette semaine', JOURS.map(function (j, i) { return si(j, 'j' + i); }), 'l-large'),
      bloc('Vivre ensemble', [
        v('silence1') && v('silence2') ? 'Le calme est demandé de ' + v('silence1') + ' à ' + v('silence2') + '.' : null,
        v('vitesse') ? 'Dans le camping, on roule au pas : ' + v('vitesse') + '.' : null, v('bbq') || null, v('animaux') || null, v('regle') || null]),
      bloc('Avant de partir', [v('dep1') ? 'Libérez votre emplacement avant ' + v('dep1') + '.' : null, v('dep2') ? 'Libérez votre location avant ' + v('dep2') + '.' : null, 'Rendez les clés, badges et bracelets.', 'Départ très tôt ? Réglez votre séjour la veille.']),
      bloc('En cas d\'urgence', [['112', 'Toutes les urgences'], ['15', 'SAMU'], ['18', 'Pompiers'], ['17', 'Police, gendarmerie'], ['114', 'Par SMS, si vous entendez mal'], si('Médecin', 'medecin'), si('Pharmacie', 'pharmacie'), si('Défibrillateur', 'defib')]),
      bloc('Nos bonnes adresses', [v('a1') || null, v('a2') || null, v('a3') || null, v('a4') || null])
    ].forEach(function (b) { if (b) g.append(b); });
    f.append(g, el('div', 'l-pied', 'Livret créé gratuitement sur www.campconnect.fr'));
    $('sans-logo').hidden = !d.logo;
  }
  document.querySelectorAll('.imprimer').forEach(function (b) {
    b.onclick = function () {
      if (!v('nom')) { aller(0); $('nom').focus(); $('manque').hidden = false; return; }
      suivre('livret_imprime'); $('apres').hidden = false;
      var titre = document.title; document.title = 'Livret d\'accueil ' + v('nom'); window.print(); setTimeout(function () { document.title = titre; }, 1500);
    };
  });
  $('nom').addEventListener('input', function () { $('manque').hidden = true; });
  $('effacer').onclick = function () { if (confirm('Effacer tout ce que vous avez rempli ?')) { try { localStorage.removeItem(CLE); } catch (e) {} location.reload(); } };
  aller(0, true); dessiner();
})();
