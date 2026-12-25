// Suivi GA4 des actions clés : demande de démo, email, téléphone, stores, réseaux, tarifs,
// lecture (75 % de la page) et visite engagée (30 s sur la page).
(function () {
  function envoyer(nom, params) { if (typeof gtag === 'function') gtag('event', nom, params || {}); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '', texte = (a.textContent || '').trim().slice(0, 60);
    if (/\.docx$/.test(h)) envoyer('telechargement_modele', { page: location.pathname });
    else if (h.indexOf('mailto:') === 0) envoyer('contact_email', { lien: texte });
    else if (h.indexOf('tel:') === 0) envoyer('contact_telephone', { lien: texte });
    else if (/#contact$/.test(h)) envoyer('demande_demo', { lien: texte, page: location.pathname });
    else if (/#(apercu|mon-camping)$/.test(h)) envoyer('clic_voir_mon_camping', { lien: texte, page: location.pathname });
    else if (/apps\.apple\.com|play\.google\.com/.test(h)) envoyer('telechargement_app', { store: /apple/.test(h) ? 'app_store' : 'google_play' });
    else if (/instagram\.com|tiktok\.com|linkedin\.com/.test(h)) envoyer('reseau_social', { reseau: h.split('/')[2] });
    else if (/\/video/.test(h)) envoyer('video_presentation', { lien: texte });
    else if (/tarifs\.html/.test(h)) envoyer('clic_tarifs', { lien: texte, page: location.pathname });
  });
  document.addEventListener('focusin', function debut(e) {
    if (!e.target.closest || !e.target.closest('.ap-form')) return;
    document.removeEventListener('focusin', debut);
    envoyer('formulaire_commence', { page: location.pathname });
  });
  var lu = false;
  window.addEventListener('scroll', function () {
    var d = document.documentElement;
    if (!lu && (window.scrollY + window.innerHeight) / d.scrollHeight >= 0.75) { lu = true; envoyer('lecture_75', { page: location.pathname }); }
  }, { passive: true });
  setTimeout(function () { if (!document.hidden) envoyer('visite_engagee_30s', { page: location.pathname }); }, 30000);
})();
