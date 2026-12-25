// Planning d'animations : tout reste dans le navigateur, rien n'est envoyé.
(function () {
  var CLE = 'cc-planning', $ = function (i) { return document.getElementById(i); }, d = {};
  try { d = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
  var JOURS = ['Samedi', 'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'], T = ['Matin', 'Après-midi', 'Soirée'];
  var EX = { s0a: 'Arrivées, tour du camping à 17 h', s1m: 'Café des lève-tôt, 9 h', s1s: "Apéro d'accueil, 19 h, au bar", s2a: 'Chasse au trésor, 15 h, dès 6 ans', s2s: 'Jeux de société, 20 h 30', s3m: 'Randonnée facile, départ 9 h', s3s: 'Concours de pétanque, 18 h', s4m: 'Marché de producteurs, 10 h', s4s: 'Cinéma en plein air, 22 h', s5a: 'Olympiades des enfants, 15 h', s5s: 'Repas partagé, 19 h 30', s6a: 'Tournoi de volley ados, 17 h', s6s: 'Scène ouverte, 21 h' };
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }
  JOURS.forEach(function (j, i) {
    var tr = document.createElement('tr'), th = document.createElement('th');
    th.scope = 'row'; th.textContent = j; tr.appendChild(th);
    T.forEach(function (t) {
      var td = document.createElement('td'), c = document.createElement('div');
      td.setAttribute('data-t', t); c.contentEditable = 'true'; c.setAttribute('role', 'textbox'); c.setAttribute('aria-label', j + ', ' + t.toLowerCase());
      c.setAttribute('data-k', 's' + i + t[0].toLowerCase()); td.appendChild(c); tr.appendChild(td);
    });
    $('corps').appendChild(tr);
  });
  var cases = document.querySelectorAll('[data-k]');
  function dessiner() { cases.forEach(function (c) { c.textContent = d[c.getAttribute('data-k')] || ''; }); $('affiche').style.setProperty('--c', d.couleur || '#23423A'); teintes(); }
  cases.forEach(function (c) {
    c.addEventListener('input', function () { d[c.getAttribute('data-k')] = c.textContent.trim().slice(0, 120); if (!c.textContent.trim()) c.textContent = ''; garder(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); c.blur(); } });
    c.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData.getData('text/plain') || '').replace(/\s+/g, ' ').slice(0, 120)); });
  });
  function teintes() {
    $('teintes').textContent = '';
    [['#23423A', 'Vert sapin'], ['#1b6f82', 'Lagon'], ['#B8432F', 'Terre cuite'], ['#5b3f8c', 'Violet']].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.style.background = x[0]; b.setAttribute('aria-label', x[1]); b.setAttribute('aria-pressed', (d.couleur || '#23423A') === x[0]);
      b.onclick = function () { d.couleur = x[0]; garder(); dessiner(); }; $('teintes').appendChild(b);
    });
  }
  function rempli() { return Object.keys(d).some(function (k) { return /^s\d/.test(k) && d[k]; }); }
  $('exemple').onclick = function () { if (rempli() && !confirm('Remplacer ce que vous avez écrit par la semaine d’exemple ?')) return; Object.keys(d).forEach(function (k) { if (/^s\d/.test(k)) delete d[k]; }); for (var k in EX) d[k] = EX[k]; garder(); dessiner(); };
  $('vider').onclick = function () { if (!confirm('Vider tout le planning ?')) return; d = { couleur: d.couleur }; garder(); dessiner(); };
  $('imprimer').onclick = function () { if (typeof gtag === 'function') gtag('event', 'planning_imprime'); window.print(); };
  dessiner();
})();
